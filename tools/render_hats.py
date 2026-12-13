import asyncio,base64,os,sys
from playwright.async_api import async_playwright
HATS=sys.argv[1].split(',');SETS=sys.argv[2].split(',');IDX=[int(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else list(range(16))
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files'])
        pg=await b.new_page(viewport={'width':900,'height':1000});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('file:///home/claude/chars/portrait.html#portraits');await pg.wait_for_function('window.__n>0',timeout=60000)
        for st in SETS:
            await pg.evaluate(f"window.__eq='{'' if st=='base' else st}'")
            for h in HATS:
                await pg.evaluate(f"window.__hat='{h}'")
                d=f'/tmp/hatpng/{st}/h-{h}';os.makedirs(d,exist_ok=True)
                for i in IDX:
                    u=await pg.evaluate(f'__shot({i})');open(f'{d}/{i}.png','wb').write(base64.b64decode(u.split(',')[1]))
        print(errs[:3]);await b.close()
asyncio.run(main())
