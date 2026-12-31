import asyncio,shutil,json,subprocess,time,os
from playwright.async_api import async_playwright
def ok(n,c): print(('PASSOU ' if c else 'FALHOU ')+n)
async def main():
  shutil.rmtree('/tmp/site',True);shutil.rmtree('/tmp/prof',True);shutil.copytree('/tmp/v1','/tmp/site')
  srv=subprocess.Popen(['python3','/tmp/srv.py']);time.sleep(1)
  async with async_playwright() as p:
    errs=[]
    async def opn(d='/tmp/prof'):
      c=await p.chromium.launch_persistent_context(d,viewport={'width':440,'height':956},accept_downloads=True)
      g=c.pages[0];g.on('pageerror',lambda e:errs.append(str(e)));g.on('dialog',lambda d:asyncio.ensure_future(d.accept()))
      await g.goto('http://localhost:8799/index.html');await g.wait_for_selector('#app section');return c,g
    async def add(g):
      await g.fill('#kg','40');await g.click('text=CONFIRMAR SÉRIE');await g.wait_for_timeout(300)
    n=lambda g:g.evaluate('sets.length')
    c,g=await opn();await g.click('text=INICIAR TREINO');await g.wait_for_selector('#kg');await add(g);await c.close()
    shutil.copytree('.','/tmp/site',dirs_exist_ok=True)
    c,g=await opn();print(errs,await g.evaluate('[typeof VIEWS,db.version,sets.length,!!active()]'));ok('atualização v1->v2 preserva série e sessão',await n(g)==1 and await g.evaluate('!!active()&&db.version===2'))
    await add(g);await add(g);ok('várias séries',await n(g)==3)
    await c.close();c,g=await opn();ok('fechar e reabrir o navegador',await n(g)==3 and await g.locator('#kg').count()==1)
    ok('duplicidade bloqueada',await g.evaluate("write('sets',s=>s.add(sets[0])).then(()=>false,()=>true)"))
    await g.fill('#kg','77');await g.click('text=+15');await g.wait_for_timeout(200);ok('+15 não apaga digitação',await g.input_value('#kg')=='77')
    await g.locator('[aria-label=Editar]').first.click();await g.fill('#kg','42');await g.click('text=SALVAR EDIÇÃO');await g.wait_for_timeout(300);ok('edição',await g.evaluate('sets.some(s=>s.kg===42)&&sets.length===3'))
    await g.click('button:text-is("Comida")');await g.fill('[data-t=food] [name=gramas]','200');await g.click('text=Simular');ok('simulação não grava',await g.evaluate('logs.length===0'))
    await g.click('text=Confirmar consumo');await g.wait_for_timeout(300);ok('cálculo nutricional',await g.evaluate('eaten(iso())[0]===256'))
    await g.click('button:text-is("Cardio")');await g.fill('[data-t=cardio] [name=minutos]','30');await g.click('text=Salvar cardio');await g.wait_for_timeout(300);await g.fill('[name=ml]','500');await g.click('text=Registrar bebida');await g.wait_for_timeout(300);ok('cardio e água',await g.evaluate('logs.length===3'))
    await g.click('button:text-is("Corpo")');await g.fill('[name=peso]','100');await g.click('text=Salvar check-in');await g.wait_for_timeout(300);ok('check-in e gráfico',await g.locator('svg').count()>0)
    ok('sem rolagem lateral 440px',await g.evaluate('document.documentElement.scrollWidth<=440'))
    await g.click('button:text-is("Treino")');await g.fill('[data-t=acc] [name=séries]','3');await g.click('[data-t=acc] .go');await g.wait_for_timeout(300);ok('abdominal e panturrilha fora das 93',await g.evaluate("of('acc').length===1&&week()===3"))
    ok('cronômetro de descanso visível',await g.is_visible('#bar'))
    await g.click('text=Finalizar treino');await g.wait_for_timeout(400);ok('finalizar sessão',await g.evaluate('!active()'))
    await g.click('button:text-is("Dados")')
    async with g.expect_download() as r: await g.click('text=relatório')
    ok('relatório para ChatGPT',(await r.value).suggested_filename.endswith('.txt'))
    async with g.expect_download() as dl: await g.click('text=Exportar backup')
    await (await dl.value).save_as('/tmp/b.json');await c.close()
    shutil.rmtree('/tmp/p2',True);c,g=await opn('/tmp/p2');await g.click('button:text-is("Dados")')
    await g.set_input_files('#file','/tmp/b.json');await g.wait_for_timeout(500);ok('restauração em perfil limpo',await g.evaluate('sets.length===3&&logs.length===5&&!!meta["load|"+sets[0].ex]'))
    open('/tmp/x.json','w').write('{"app":"x"}');await g.set_input_files('#file','/tmp/x.json');await g.wait_for_timeout(300);ok('arquivo inválido rejeitado',await n(g)==3)
    json.dump({'formato':'gorila-historico','sets':[{'date':'2026-12-01','ex':'Hack','n':1,'kg':60,'reps':10,'rir':2}]},open('/tmp/h.json','w'))
    await g.set_input_files('#file','/tmp/h.json');await g.wait_for_timeout(500);ok('importar histórico',await n(g)==4)
    ok('sem erros de JavaScript',not errs);print(errs[:3]);await c.close()
  srv.kill()
asyncio.run(main())
