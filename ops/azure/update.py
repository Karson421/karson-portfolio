"""Run as a systemd oneshot in the Azure Compose directory."""
import hashlib, json, os, re, shutil, subprocess, tarfile, tempfile, time, traceback
from pathlib import Path

APPS = {
    'pinkbook': ('blog', 'blog', '/api/articles'),
    'arcanaverse': ('tarot', 'arcana', '/api/v1/Themes'),
    'tavola': ('larder', 'larder', '/api/StandardIngredients'),
}

def run(*args):
    return subprocess.check_output(args, text=True, timeout=180).strip()

def get(url, *args):
    return run('curl', '-fsSL', '--max-time', '150', '--proto', '=https', *args, url)

def update(repo, service, folder, probe):
    base = 'https://api.github.com/repos/Karson421/' + repo
    def api(path):
        return json.loads(get(base + path))
    def current():
        return run('git','ls-remote','https://github.com/Karson421/'+repo+'.git','refs/heads/main').split()[0]
    site = Path('sites') / folder
    marker = site / 'deployed.txt'
    releases = api('/releases?per_page=5')
    for release in releases:
        match = re.fullmatch(r'azure-(\d+)-(\d+)', release['tag_name'])
        if match and release['author']['login']=='github-actions[bot]' and release['prerelease']:
            break
    else:
        return
    sha = release['target_commitish']
    if not re.fullmatch('[a-f0-9]{40}', sha) or (marker.exists() and marker.read_text().strip()==sha):
        return
    path='/actions/runs/'+match[1]
    job=api(path)
    if not (job['path']=='.github/workflows/azure.yml' and job['head_branch']=='main'
            and job['head_sha']==sha and job['event'] in ('push','workflow_dispatch')
            and job['status']=='in_progress' and str(job['run_attempt'])==match[2]):
        return
    if not any(j['name']=='verify' and j['conclusion']=='success' for j in api(path+'/jobs')['jobs']):
        return
    asset=next(a for a in release['assets'] if a['name']=='release.tgz')
    if current()!=sha: return
    print('Installing',repo,sha,flush=True)
    with tempfile.TemporaryDirectory(dir='.') as tmp:
        stage=Path(tmp)
        archive=stage/'release.tgz'
        get(asset['browser_download_url'],'-o',str(archive))
        with archive.open('rb') as f:
            assert 'sha256:'+hashlib.file_digest(f,'sha256').hexdigest()==asset['digest']
        with tarfile.open(archive) as t:
            t.extractall(stage,filter='data')
        assert (stage/'site/index.html').stat().st_size>0
        run('docker','load','-i',str(stage/'image.tar'))
        new='ks-'+service+':'+sha
        target='karson-showcase-'+service
        run('docker','image','inspect','-f','{{.Architecture}}',new)
        if current()!=sha or api(path)['status']!='in_progress':return
        previous=Path('.rollback')/service
        previous.mkdir(exist_ok=True,parents=True)
        old=run('docker','image','inspect','-f','{{.Id}}',target)
        run('docker','tag',old,target+':previous')
        def restart(image):
            run('docker','tag',image,target)
            run('docker','compose','up','-d','--no-deps','--no-build','--force-recreate',service)
        def swap(src,dst):
            if dst.exists(): shutil.rmtree(dst)
            src.rename(dst)
        catalogue=Path('catalogue.json')
        if service=='larder':
            shutil.copy2(catalogue,previous/'catalogue.json')
            (stage/'catalogue.json').chmod(0o644)
            (stage/'catalogue.json').replace(catalogue)
        host='https://'+repo+'-20-89-97-249.sslip.io'
        try:
            restart(new)
            for attempt in range(24):
                try:
                    for endpoint in ['/healthz',probe]:
                        run('curl','-fs','--max-time','6','-o','/dev/null',host+endpoint)
                    break
                except subprocess.CalledProcessError:
                    time.sleep(3)
            else:raise RuntimeError('API failed health checks')
            swap(site,previous/'site')
            (stage/'site').rename(site)
            assert get(host+'/').strip()==(site/'index.html').read_text().strip()
            marker.write_text(sha+'\n')
        except Exception:
            if not (stage/'site').exists() or not site.exists():swap(previous/'site',site)
            if service=='larder':shutil.copy2(previous/'catalogue.json',catalogue)
            restart(old)
            raise
        finally:
            subprocess.run(['docker','image','rm',new],check=False)
        print('Healthy',repo,sha,flush=True)

if __name__=='__main__':
    for name,app in APPS.items():
        try:update(name,*app)
        except Exception:traceback.print_exc()
