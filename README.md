# Decanly · tienda académica

Catálogo de decants de perfume de 5 ml con precios en soles y bolsa temporal. El panel administra productos. Las categorías y etiquetas se seleccionan de listas iniciales. No incluye pagos ni registro de pedidos. La portada y el catálogo adaptan las plantillas de Decanly a Angular. Los 50 SVG de frontend/public/perfume-*.svg contienen los nombres y marcas suministrados. Las familias, precios, stock y etiquetas son ejemplos editables. El anuncio de envío es ilustrativo. El logotipo tipográfico y los fondos de la portada sustituyen los recursos faltantes de assets.zip.

La ruta / muestra las tres campañas y permite filtrar por marca. /catalogo abre el listado directamente. Pulsa una foto para ver la ficha. La bolsa se mantiene en la pestaña mediante sessionStorage. El campo Marca del panel permite incluir el producto en el filtro por marca.

El archivo backend/src/main/resources/perfumes.csv carga 50 productos en bases nuevas. Si detecta los cuatro ejemplos iniciales y sus tres categorías, conserva esos registros y agrega la colección. Las demás bases con categorías se mantienen sin importar el CSV. Cambiar el CSV después de la primera carga no actualiza los productos existentes. Usa el panel para editarlos.

## Preparar el proyecto

Usa JDK 17 o 21, Maven 3.9, Spring Tools para Eclipse con Lombok, Node 22.12+ o 24, y MySQL 8. Abre la carpeta que contiene compose.yaml.

1. En MySQL Workbench ejecuta database/crear.sql con una cuenta de desarrollo que tenga permisos sobre decanly. El script crea las seis tablas sin borrar datos. Otra opción es Docker Compose. Crea un archivo local .env con DB_PASSWORD y ADMIN_PASSWORD, una asignación NOMBRE=valor por línea, usando claves alfanuméricas propias de 16 o más caracteres. Ejecuta docker compose up -d y espera a que MySQL acepte conexiones. Con Docker, la base se crea al inicializar el volumen y Hibernate crea las tablas al arrancar.
2. En Eclipse selecciona File → Import → Maven → Existing Maven Projects y elige backend. Configura el JDK y espera la descarga de dependencias. Si el editor no detecta los getters de Lombok, instala Lombok en Eclipse y reinicia el IDE.
3. En Run Configurations → Spring Boot App → TiendaApplication → Environment agrega DB_USER, DB_PASSWORD y ADMIN_PASSWORD. DB_USER es tu cuenta MySQL local o decanly con Docker. Usa los valores del archivo .env si usaste Docker. Eclipse no lo carga automáticamente. Ejecuta Run As → Spring Boot App. También puedes exportar esas variables y ejecutar mvn spring-boot:run desde backend.
4. En frontend ejecuta npm ci y luego npm start. Abre la tienda en el puerto 4200 y entra en Administración (/admin). Usa admin y la clave que definiste en ADMIN_PASSWORD. En esta máquina de desarrollo las claves aleatorias se guardaron en .env, excluido del repositorio. La contraseña inicial se aplica solo si no hay usuarios. Cambiar la variable después no restablece contraseñas.
5. Comprueba el arranque con GET /actuator/health en el puerto 8080. El servidor Angular reenvía /api al backend mediante proxy.json. Para compilar usa mvn package desde backend y npm run build desde frontend.

## Recorrido de una petición

Admin (admin.ts) toma los datos de ngModel. Api (api.ts) envía JSON con HttpClient. CatalogoController valida el objeto Datos, busca las referencias existentes y guarda el producto dentro de una transacción. Los repositorios Spring Data JPA ejecutan las operaciones sobre MySQL. Al volver, Angular solicita la lista actualizada. El catálogo usa una consulta JPQL con EntityGraph para traer las relaciones antes de cerrar la transacción.

| Método | Ruta | Uso |
|---|---|---|
| GET | /api/productos | Catálogo público |
| GET | /api/categorias y /api/etiquetas | Opciones del catálogo y del formulario |
| POST | /api/productos | Crear, devuelve 201 |
| PUT | /api/productos/{id} | Actualizar, devuelve 200 |
| DELETE | /api/productos/{id} | Eliminar, devuelve 204 |
| GET | /api/sesion | Consultar usuario autenticado |

Ejemplo de POST o PUT con identificadores de una base nueva

```json
{"nombre":"Lima","precio":29.90,"stock":8,"categoriaId":1,"etiquetaIds":[1,2],"descripcion":"Notas cítricas","marca":"Ejemplo","imagen":"/perfume-00.svg"}
```

Spring Security exige sesión de administrador para escribir. GET /api/csrf prepara la cookie XSRF-TOKEN. Angular envía su valor como cabecera X-XSRF-TOKEN para operaciones de escritura. POST /api/login recibe username y password como formulario. Spring compara la clave con el hash BCrypt de usuario y devuelve 204 o 401. Tras entrar se renueva el token con GET /api/csrf. POST /api/logout cierra la sesión. Usa HTTPS y configuración de producción antes de exponer el sistema a Internet.

## Relaciones para la exposición

- Producto → Ficha es OneToOne. La ficha contiene marca, descripción e imagen. Se guarda y elimina junto al producto.
- Categoria → productos es OneToMany. Producto → categoria es ManyToOne. JsonIgnore evita recursión al serializar.
- Producto ↔ Etiqueta es ManyToMany por producto_etiqueta. Borrar un producto conserva las etiquetas compartidas.

## Prueba opcional de extremo a extremo

Con los servidores activos, Python y ADMIN_PASSWORD exportada, ejecuta desde la raíz en un entorno virtual de pruebas

```sh
python -m pip install playwright
python -m playwright install chromium
python pruebas/crud.py
```

Usa una base de desarrollo con al menos un producto disponible. La prueba añade a la bolsa, inicia sesión, crea un producto temporal, lo edita, lo elimina y sale. Puedes definir CHROMIUM con la ruta de un navegador instalado.
