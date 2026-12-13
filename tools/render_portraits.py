import asyncio,base64,os
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files'])
        pg=await b.new_page(viewport={'width':900,'height':1000})
        await pg.goto('file:///home/claude/chars/portrait.html#portraits');await pg.wait_for_function('window.__n>0',timeout=60000)
        for eq in ['bad','tt','ten']:
            os.makedirs(f'/home/claude/hub/p/{eq}',exist_ok=True)
            await pg.evaluate(f"window.__eq='{eq}'")
            for i in range(16):
                d=await pg.evaluate(f'__shot({i})');open(f'/home/claude/hub/p/{eq}/{i}.png','wb').write(base64.b64decode(d.split(',')[1]))
        await b.close()
asyncio.run(main())
