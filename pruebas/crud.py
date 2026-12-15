"""Ejecutar contra la tienda local de desarrollo con ADMIN_PASSWORD definido."""
import os
import uuid
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    page = browser.new_page()
    page.goto("http://localhost:4200/")
    page.locator(".destacados .comprar:enabled").first.click()
    expect(page.locator(".carrito .linea")).to_have_count(1)
    page.get_by_text("Vaciar carrito").click()
    expect(page.locator(".carrito .linea")).to_have_count(0)
    page.get_by_text("Seguir comprando →").click()
    expect(page.locator('header a[href^="/admin"]')).to_have_count(0)
    page.get_by_text("Cuenta", exact=True).click()
    expect(page.get_by_text("Abrir administración")).to_have_count(0)
    page.locator('[name=usuario]').fill("admin")
    page.locator('[name=clave]').fill(os.environ["ADMIN_PASSWORD"])
    page.get_by_text("Entrar").click()
    page.get_by_text("Abrir administración").click()
    page.get_by_text("Nuevo producto").click()
    nombre = "Prueba " + uuid.uuid4().hex
    page.locator('[name=nombre]').fill(nombre)
    page.locator('[name=descripcion]').fill("Temporal")
    page.get_by_text("Nuevo", exact=True).click()
    page.get_by_text("Guardar").click()
    page.locator(".row").filter(has_text=nombre).get_by_text("Editar").click()
    page.locator('[name=nombre]').fill(nombre + " editada")
    page.get_by_text("Guardar").click()
    page.once("dialog", lambda dialog: dialog.accept())
    page.locator(".row").filter(has_text=nombre+" editada").get_by_text("Eliminar").click()
    expect(page.get_by_text("Producto eliminado.")).to_be_visible()
    expect(page.locator(".row").filter(has_text=nombre)).to_have_count(0)
    page.get_by_text("Cerrar sesión").click()
    expect(page.get_by_text("Entrar")).to_be_visible()
    expect(page.get_by_text("Abrir administración")).to_have_count(0)
    browser.close()
    print("Bolsa, login, CRUD y cierre de sesión correctos")
