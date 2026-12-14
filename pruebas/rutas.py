"""Verifica Angular Router y los enlaces directos con el servidor de desarrollo."""
import os
import re
from playwright.sync_api import expect, sync_playwright

base = 'http://localhost:4200'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    page = browser.new_page(viewport={'width':390, 'height':850})
    page.set_default_timeout(6000)
    errores = []
    page.on('pageerror', lambda error: errores.append(str(error)))
    page.goto(base)
    expect(page).to_have_url(base+'/inicio')
    menu = page.locator('header')
    page.evaluate('window.pruebaSPA = true')
    marca = page.locator('.brand-rail a').first
    nombre_marca = marca.inner_text()
    marca.click()
    expect(page).to_have_url(re.compile(r'/catalogo\?marca='))
    tarjeta = page.locator('.catalogo article').first
    expect(tarjeta.locator(':scope > small')).to_have_text(nombre_marca)
    nombre = tarjeta.locator('h3').inner_text()
    with page.expect_response(re.compile(r'/api/productos/\d+$')) as consulta:
        tarjeta.locator('.foto').click()
    assert consulta.value.status == 200
    producto = consulta.value.json()
    assert producto['nombre'] == nombre
    expect(page.locator('.detalle')).to_contain_text(nombre)
    page.get_by_text('← Volver al catálogo').click()
    expect(page).to_have_url(re.compile(r'/catalogo\?marca='))
    page.get_by_text('Todos',exact=True).click()
    page.get_by_text('Siguiente →',exact=True).click()
    expect(page).to_have_url(base+'/catalogo?pagina=2')
    page.go_back()
    expect(page).to_have_url(base+'/catalogo')
    menu.get_by_text('Promociones').click()
    expect(page).to_have_url(base+'/promociones')
    page.locator('.packs .comprar:enabled').first.click()
    page.get_by_text('Seguir comprando →').click()
    menu.locator('.cesta').click()
    expect(page).to_have_url(base+'/carrito')
    expect(page.locator('.linea')).to_have_count(1)
    assert page.evaluate('window.pruebaSPA') is True
    page.reload()
    expect(page.locator('.linea')).to_have_count(1)
    page.get_by_text('Vaciar carrito').click()
    expect(page.locator('.linea')).to_have_count(0)

    editar = base+'/admin/perfumes/editar/'+str(producto['id'])
    page.goto(editar)
    expect(page).to_have_url(re.compile(r'/cuenta\?volver='))
    page.fill('[name=usuario]','admin')
    page.fill('[name=clave]',os.environ['ADMIN_PASSWORD'])
    page.get_by_text('Entrar').click()
    expect(page).to_have_url(editar)
    expect(page.locator('[name=nombre]')).to_have_value(nombre)
    page.get_by_text('Cancelar').click()
    expect(page).to_have_url(base+'/admin/perfumes')
    menu.get_by_text('Cuenta').click()
    expect(page.locator('.login h1')).to_have_text('admin')
    page.get_by_text('Cerrar sesión').click()
    expect(page.get_by_text('Entrar')).to_be_visible()
    for path in ('/catalogo/999999999','/catalogo/no-valido'):
        page.goto(base+path)
        expect(page.get_by_text('Perfume no encontrado.')).to_be_visible()
    page.goto(base+'/ruta-inexistente')
    expect(page.locator('h1')).to_contain_text('404')
    expect(menu).to_be_visible()
    assert not errores, errores
    browser.close()
    print('OK: SPA, filtros, ID, historial, carrito, cuenta, rutas protegidas y 404')
