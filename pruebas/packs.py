"""CRUD de packs y comprobación del carrito frente a cambios de composición."""
import os
from uuid import uuid4
from playwright.sync_api import expect, sync_playwright

base = 'http://localhost:4200'
api = base + '/api/packs'


def csrf(page):
    page.request.get(base + '/api/csrf')
    token = next(c['value'] for c in page.context.cookies() if c['name'] == 'XSRF-TOKEN')
    return {'X-XSRF-TOKEN': token}


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    admin = browser.new_page(viewport={'width': 390, 'height': 850})
    cliente = browser.new_page()
    cliente.context.route('https://wa.me/**', lambda route: route.abort())
    for page in (admin, cliente):
        page.set_default_timeout(8000)
    admin.goto(base + '/admin/promociones/packs')
    admin.fill('[name=usuario]', 'admin')
    admin.fill('[name=clave]', os.environ['ADMIN_PASSWORD'])
    admin.get_by_text('Entrar').click()
    expect(admin.get_by_text('Nuevo pack')).to_be_visible()
    admin.locator('.modulos').get_by_text('Promociones').click()
    admin.get_by_text('Gestionar packs').click()
    admin.get_by_text('Nuevo pack').click()
    nombre = 'Pack de prueba ' + uuid4().hex[:8]
    admin.get_by_label('Nombre del pack').fill(nombre)
    admin.get_by_label('Ocasión').fill('Fin de semana')
    guardar = admin.get_by_text('Guardar pack')
    expect(guardar).to_be_disabled()
    opciones = admin.locator('form select')
    for i in range(3):
        opciones.nth(i).select_option(index=i+1)
    expect(opciones.nth(1).locator('option').nth(1)).to_have_js_property('disabled', True)
    expect(admin.locator('.resumen img')).to_have_count(3)
    assert admin.evaluate('document.documentElement.scrollWidth') == 390
    with admin.expect_response(lambda r: r.url == api and r.request.method == 'POST') as respuesta:
        guardar.click()
    assert respuesta.value.status == 201
    pack = respuesta.value.json()
    recurso = api + '/' + str(pack['id'])
    try:
        fila = admin.locator('article').filter(has_text=nombre)
        expect(fila).to_be_visible()
        assert admin.evaluate('document.documentElement.scrollWidth') == 390
        assert cliente.request.delete(recurso, headers=csrf(cliente)).status == 401
        repetido = dict(pack, productoIds=[pack['productoIds'][0]]*3)
        assert admin.request.put(recurso, data=repetido, headers=csrf(admin)).status == 400
        cliente.goto(base + '/promociones')
        tarjeta = cliente.locator('article').filter(has_text=nombre)
        tarjeta.locator('.comprar').click()
        expect(cliente.locator('.linea')).to_contain_text(nombre)
        fila.get_by_text('Editar').click()
        opciones.nth(2).select_option(index=4)
        with admin.expect_response(recurso) as editado:
            guardar.click()
        assert editado.value.status == 200
        nuevo = editado.value.json()
        assert nuevo['productoIds'][2] != pack['productoIds'][2]
        expect(fila).to_contain_text(nuevo['perfumes'][2])
        cliente.fill('[name=cliente]', 'Prueba')
        cliente.fill('[name=telefono]', '900000000')
        cliente.fill('[name=direccion]', 'Prueba de pack')
        with cliente.expect_response('**/api/pedidos') as pedido:
            cliente.get_by_text('Pagar por WhatsApp').click()
        assert pedido.value.status == 409
        cliente.reload()
        expect(tarjeta).to_contain_text(nuevo['perfumes'][2])
        expect(cliente.locator('.cesta span')).to_have_text('0')
        admin.once('dialog', lambda dialog: dialog.accept())
        with admin.expect_response(recurso) as borrado:
            fila.get_by_text('Eliminar').click()
        assert borrado.value.status == 204
        expect(fila).to_have_count(0)
        assert all(p['id'] != pack['id'] for p in cliente.request.get(api).json())
    finally:
        if any(p['id'] == pack['id'] for p in admin.request.get(api).json()):
            admin.request.delete(recurso, headers=csrf(admin))
    browser.close()
    print('OK: permisos, alta, edición, carrito desactualizado y baja del pack')
