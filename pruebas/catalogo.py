"""Requiere los perfumes de ejemplo. Impide enviar mensajes reales durante la prueba."""
import os
from urllib.parse import urlparse, parse_qs
from playwright.sync_api import sync_playwright, expect

url = 'http://localhost:4200'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    ctx = browser.new_context()
    ctx.route('https://wa.me/**', lambda route: route.abort())
    page = ctx.new_page()
    page.set_default_timeout(6000)
    page.goto(url)
    expect(page.locator('.brand-rail a')).to_have_count(5)
    expect(page.locator('.destacados article')).to_have_count(4)
    expect(page.locator('.nuevos .ingreso')).to_have_count(4)
    page.get_by_text('Catálogo', exact=True).click()
    for width, cols in [(1280,4),(390,2)]:
        page.set_viewport_size({'width':width,'height':850})
        cards = page.locator('.catalogo article')
        expect(cards).to_have_count(12)
        positions = cards.evaluate_all('els=>els.map(e=>[e.offsetLeft,e.offsetTop])')
        assert len(set(x for x,y in positions)) == cols
        assert len(set(y for x,y in positions)) == 12//cols
        assert page.evaluate('document.documentElement.scrollWidth') == width
        current = cards.first.inner_text()
        page.get_by_text('Siguiente →').click()
        assert cards.first.inner_text()!=current
        page.get_by_text('← Anterior').click()
    page.get_by_text('Promociones',exact=True).click()
    expect(page.locator('.packs article')).to_have_count(4)
    page.locator('.packs .comprar').first.click()
    expect(page.locator('.mini img')).to_have_count(3)
    page.get_by_label('Aumentar cantidad').click()
    page.get_by_text('Seguir comprando →').click()
    page.get_by_text('Catálogo',exact=True).click()
    page.fill('[type=search]', 'Erba Pura')
    page.locator('.catalogo .comprar').click()
    expect(page.locator('.linea')).to_have_count(2)
    page.fill('[name=cliente]', 'Cliente & Prueba')
    page.fill('[name=telefono]', '900000000')
    page.fill('[name=direccion]', 'Calle #123, Perú')
    before = ctx.request.get(url+'/api/productos').json()
    prices = {p['nombre']:round(p['precio']*100) for p in before}
    expected = sum(prices[n] for n in ['Stronger Intensely','Erba Pura','Born In Roma Intense'])
    expected = 2*((expected*9+5)//10)+prices['Erba Pura']
    with page.expect_response('**/api/pedidos') as saved:
        page.get_by_text('Pagar por WhatsApp').click()
    assert saved.value.status==201, saved.value.status
    order = saved.value.json()
    try:
        assert order['total']==expected/100 and len(order['detalles'])==4
        expect(page.locator('.carrito')).to_contain_text('registrado')
        link = urlparse(page.get_by_text('Abrir WhatsApp').get_attribute('href'))
        assert link.netloc=='wa.me' and link.path=='/51941247056'
        message = parse_qs(link.query)['text'][0]
        for text in ['Cliente & Prueba','900000000','Calle #123, Perú','2 × Pack Poder Absoluto',
                     '1 × Erba Pura','Born In Roma Intense','Stronger Intensely',f"Total: S/ {order['total']:.2f}"]:
            assert text in message
        after = ctx.request.get(url+'/api/productos').json()
        stock = lambda items: next(p['stock'] for p in items if p['nombre']=='Erba Pura')
        assert stock(before)-stock(after)==3
    finally:
        admin=browser.new_page()
        admin.goto(url+'/admin')
        admin.fill('[name=usuario]','admin')
        admin.fill('[name=clave]',os.environ['ADMIN_PASSWORD'])
        admin.get_by_text('Entrar').click()
        admin.locator('.modulos').get_by_text('Pedidos').click()
        row=admin.locator('.row').filter(has_text='Cliente & Prueba').filter(has_text='Pedido #'+str(order['id']))
        admin.once('dialog',lambda d:d.accept())
        row.get_by_text('Eliminar').click()
        expect(row).to_have_count(0)
        restored=ctx.request.get(url+'/api/productos').json()
        # JPA puede devolver el conjunto de etiquetas en distinto orden.
        for producto in before+restored:
            producto['etiquetas'].sort(key=lambda etiqueta: etiqueta['id'])
        assert restored==before
    print('OK: paginación PC y móvil, pack + perfume, stock, descuento y enlace de WhatsApp')
    browser.close()
