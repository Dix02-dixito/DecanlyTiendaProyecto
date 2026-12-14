"""Prueba local de promociones, carrito anónimo y gestión de pedidos."""
import os
from uuid import uuid4
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    admin = browser.new_page()
    admin.set_default_timeout(6000)
    admin.on('dialog', lambda dialog: dialog.accept())
    admin.goto('http://localhost:4200/admin')
    admin.fill('[name=usuario]', 'admin')
    admin.fill('[name=clave]', os.environ['ADMIN_PASSWORD'])
    admin.get_by_text('Entrar').click()
    admin.get_by_text('Nuevo producto').click()
    nombre = 'Ensayo ' + uuid4().hex[:8]
    for campo, valor in [('nombre',nombre),('precio','20'),('stock','3'),('descripcion','Prueba')]:
        admin.fill('[name='+campo+']',valor)
    admin.get_by_text('Guardar').click()
    admin.get_by_text(nombre,exact=True).wait_for()
    def modulo(texto):
        admin.locator('.modulos').get_by_text(texto).click()
    modulo('Promociones')
    admin.get_by_text('Nueva promoción').click()
    admin.fill('[name=nombre]', 'Oferta '+nombre)
    admin.select_option('[name=productoId]',label=nombre)
    admin.get_by_text('Guardar').click()
    promo = admin.locator('.row').filter(has_text=nombre)
    promo.get_by_text('Editar').click()
    admin.fill('[name=porcentaje]', '25')
    admin.get_by_text('Guardar').click()
    expect(promo).to_contain_text('25%')

    cliente = browser.new_page()
    cliente.set_default_timeout(6000)
    cliente.goto('http://localhost:4200/catalogo')
    ficha = cliente.locator('article').filter(has_text=nombre)
    expect(ficha).to_contain_text('15.00')
    ficha.get_by_text('Añadir +').click()
    cliente.get_by_text('Mi bolsa (1)').click()
    cliente.get_by_text('+', exact=True).click()
    expect(cliente.locator('.panel')).to_contain_text('30.00')
    with cliente.expect_response('**/api/pedidos') as respuesta:
        cliente.get_by_text('Pagar',exact=True).click()
    assert respuesta.value.status == 201, respuesta.value.status
    pedido = respuesta.value.json()
    assert pedido['total']==30 and pedido['detalles'][0]['cantidad']==2
    expect(cliente.get_by_text('Mi bolsa (0)')).to_be_visible()
    assert cliente.request.get('http://localhost:4200/api/pedidos').status==401
    modulo('Perfumes')
    fila = admin.locator('.row').filter(has_text=nombre)
    expect(fila).to_contain_text('Stock 1')
    modulo('Pedidos')
    orden = admin.locator('.row').filter(has_text=nombre)
    expect(orden).to_contain_text('30.00')
    for estado in ['ENVIADO','REGISTRADO']:
        with admin.expect_response('**/api/pedidos/'+str(pedido['id'])) as cambio:
            orden.locator('select').select_option(estado)
        assert cambio.value.status==204
        expect(orden.locator('select')).to_be_enabled()
    orden.get_by_text('Eliminar').click()
    expect(orden).to_have_count(0)
    modulo('Promociones')
    promo.get_by_text('Eliminar').click()
    expect(promo).to_have_count(0)
    modulo('Perfumes')
    expect(fila).to_contain_text('Stock 3')
    fila.get_by_text('Eliminar').click()
    expect(fila).to_have_count(0)
    print('Promoción, compra anónima, total, permisos, estado e inventario correctos')
    browser.close()
