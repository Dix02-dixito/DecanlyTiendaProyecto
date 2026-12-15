# Decanly · tienda académica

Catálogo de decants de perfume de 5 ml con precios en soles y carrito temporal. El panel administra perfumes, promociones y pedidos. Las categorías y etiquetas se seleccionan de listas iniciales. Se registra el pedido en MySQL y se coordina el pago por WhatsApp. La portada y el catálogo adaptan las plantillas de Decanly a Angular. Los 50 SVG de frontend/public/perfume-*.svg contienen los nombres y marcas suministrados. Las familias, precios, stock y etiquetas son ejemplos editables. El anuncio de envío es ilustrativo. El logotipo tipográfico y los fondos de la portada sustituyen los recursos faltantes de assets.zip.

La portada muestra las primeras cinco marcas distintas, destacados, nuevos ingresos y cuatro familias visuales. La imagen de las familias se generó para esta versión. Los filtros de verano e invierno sugieren familias frescas y dulces o amaderadas, respectivamente. /catalogo muestra 12 perfumes por página en cuatro columnas en escritorio o dos en móvil. Pulsa una foto para ver la ficha. El carrito guarda identificadores y cantidades en sessionStorage mientras la pestaña permanece abierta.

En **Promociones** se muestran los packs de tres decants. El 10 % se aplica a la suma de los precios regulares, sin combinarse con descuentos individuales. El inicio muestra hasta cuatro packs. La primera vez, Spring carga los ejemplos de `PackInicial.java` para los que encuentra los tres perfumes. A partir de ahí, usa los identificadores guardados en MySQL, así que puedes renombrar perfumes sin romper los packs.

El archivo backend/src/main/resources/perfumes.csv carga 50 productos en bases nuevas. Si detecta los cuatro ejemplos iniciales y sus tres categorías, conserva esos registros y agrega la colección. Las demás bases con categorías se mantienen sin importar el CSV. Cambiar el CSV después de la primera carga no actualiza los productos existentes. Usa el panel para editarlos.

## Preparar el proyecto

La base MySQL se llama `decanlyProyectoAngularEclipse`. El usuario de Docker sigue siendo `decanly`. Si vienes de la versión anterior, exporta primero las tablas y los datos de `decanly` sin incluir CREATE DATABASE ni USE. Docker usa un volumen nuevo y conserva el anterior. Importa la copia en la nueva base vacía antes de iniciar Spring Boot.

Usa JDK 17 o 21, Maven 3.9, Spring Tools para Eclipse con Lombok, Node 22.12+ o 24, y MySQL 8. Abre la carpeta que contiene compose.yaml.

1. En MySQL Workbench ejecuta database/crear.sql con una cuenta de desarrollo que tenga permisos sobre `decanlyProyectoAngularEclipse`. El script crea las once tablas sin borrar datos. Otra opción es Docker Compose. Crea un archivo local .env con DB_PASSWORD y ADMIN_PASSWORD, una asignación NOMBRE=valor por línea, usando claves alfanuméricas propias de 16 o más caracteres. Ejecuta docker compose up -d y espera a que MySQL acepte conexiones. Con Docker, la base se crea al inicializar el volumen y Hibernate crea las tablas al arrancar.
2. En Eclipse selecciona File → Import → Maven → Existing Maven Projects y elige backend. Configura el JDK y espera la descarga de dependencias. Si el editor no detecta los getters de Lombok, instala Lombok en Eclipse y reinicia el IDE.
3. En Run Configurations → Spring Boot App → TiendaApplication → Environment agrega DB_USER, DB_PASSWORD y ADMIN_PASSWORD. DB_USER es tu cuenta MySQL local o decanly con Docker. Usa los valores del archivo .env si usaste Docker. Eclipse no lo carga automáticamente. Ejecuta Run As → Spring Boot App. También puedes exportar esas variables y ejecutar mvn spring-boot:run desde backend.
4. En frontend ejecuta npm ci y luego npm start. Abre la tienda en el puerto 4200. En **Cuenta**, inicia sesión con `admin` y la clave que definiste en `ADMIN_PASSWORD`. Pulsa **Abrir administración**. El archivo local `.env` se excluye del repositorio. La contraseña inicial se aplica solo si no hay usuarios. Cambiar la variable después no restablece contraseñas.
5. Comprueba el arranque con GET /actuator/health en el puerto 8080. El servidor Angular reenvía /api al backend mediante proxy.json. Para compilar usa mvn package desde backend y npm run build desde frontend.

## Trasladar la tienda a otra PC

1. En MySQL Workbench, abre **Server → Data Export**, selecciona todas las tablas de `decanlyProyectoAngularEclipse`, elige **Dump Structure and Data** y **Export to Self-Contained File**. Guarda la copia en un lugar privado. Contiene los pedidos, datos de clientes y el hash de la contraseña.
2. En la segunda PC, antes de iniciar Spring, crea un esquema vacío con el mismo nombre. En **Server → Data Import**, elige **Import from Self-Contained File**, selecciona la copia y ese esquema de destino. Comprueba que se importó `usuario` con la consulta `SELECT nombre FROM decanlyProyectoAngularEclipse.usuario;`.
3. Configura en Eclipse `DB_USER` y `DB_PASSWORD` según la instalación de MySQL de destino. Arranca el backend y ejecuta `npm ci` y `npm start` en el frontend. Puedes iniciar sesión con la misma cuenta y contraseña. Spring lee el hash BCrypt guardado en la tabla `usuario`.
4. Si prefieres empezar solo con el código y la base vacía, configura también `ADMIN_PASSWORD` antes del primer arranque. Spring crea la cuenta automáticamente si la tabla de usuarios está vacía. El archivo `database/crear.sql` solo contiene la estructura. Para conservar tus cambios y pedidos hace falta exportar los datos.

## Carrito y administración

En **Cuenta → Abrir administración → Promociones → Gestionar packs** puedes crear, consultar, editar y eliminar packs. Indica nombre, ocasión y tres perfumes distintos. El formulario muestra una vista previa de las fotos y el precio. Al eliminar un pack, se marca como inactivo y se liberan sus perfumes. Los pedidos anteriores conservan sus importes. Antes de eliminar un perfume incluido en un pack, reemplázalo en el pack o elimina el pack.

1. En Administración → Promociones selecciona un perfume y asigna un descuento del 1 al 99 %. Se admite una promoción por perfume. El precio final se redondea a céntimos antes de multiplicar por la cantidad.
2. Añade perfumes o packs al carrito. Desde el icono superior derecho puedes modificar cantidades, quitar artículos o vaciar el carrito. Completa el nombre, teléfono y dirección y pulsa Pagar por WhatsApp. El servidor comprueba el stock y el precio unitario de cada línea, calcula el total y descuenta las unidades. Si algo falla, la transacción revierte todos los cambios. Tras guardar el pedido se abre un mensaje para +51 941 247 056 con los datos de entrega, las cantidades, los precios y el total. El cliente confirma el envío en WhatsApp. Si el navegador bloquea la ventana, pulsa Abrir WhatsApp en el carrito. Cerrar el chat no cancela el pedido. La aplicación no cobra dinero ni confirma la recepción del mensaje.
3. Abre Administración → Pedidos para consultar la fecha, el detalle y el total. El alta se realiza desde el carrito. Los pedidos nuevos incluyen los datos de entrega. Hibernate añade los campos a las bases existentes al arrancar con ddl-auto=update. El panel permite cambiar el estado y eliminar pedidos. Eliminar un pedido registrado repone las unidades de los perfumes que siguen en el catálogo. Eliminar uno enviado o entregado no repone existencias.

Como en el ejemplo, entity contiene las entidades, repository las interfaces JpaRepository y service la lógica transaccional con inyección por constructor. controller expone las rutas REST. Pedido.agregar sincroniza ambos extremos de la relación OneToMany con DetallePedido. PedidoService guarda con saveAndFlush y PedidoRepository carga detalles con JOIN FETCH. Los precios y nombres de la venta se conservan aunque cambie la ficha. En MySQL se usa IDENTITY para los identificadores, por lo que Hibernate no agrupa esos INSERT en lotes.

## Angular y navegación

En `frontend/src/app`, `app.config.ts` registra `provideRouter(routes)` y `provideHttpClient()`. El menú de `app.component.html` usa `routerLink` y `routerLinkActive`. Angular cambia la página dentro de `router-outlet` sin recargar el documento. Cada carpeta de `pages` contiene un componente standalone con su propio TypeScript, HTML y CSS. Los modelos están en `models` y las llamadas HTTP en `services`.

| Ruta en `app.routes.ts` | Componente | Función |
|---|---|---|
| `/inicio` | InicioComponent | Marcas, destacados y nuevos ingresos |
| `/catalogo` | CatalogoComponent | Filtros y paginación por URL, por ejemplo `/catalogo?pagina=2` |
| `/catalogo/:id` | DetalleComponent | Lee el identificador con `ActivatedRoute.paramMap` y consulta la ficha |
| `/promociones` | PromocionesComponent | Packs de perfumes con descuento |
| `/cuenta` | CuentaComponent | Inicio y cierre de sesión del administrador |
| `/carrito` | CarritoComponent | Cantidades, datos de entrega y registro del pedido |

La raíz redirige a `/inicio`. El catálogo lee `marca`, `aroma`, `categoria`, `q` y `pagina` desde `queryParamMap` para conservar la búsqueda al volver de una ficha. Una ruta desconocida muestra la página 404.

El panel carga las rutas hijas de `pages/admin/admin.routes.ts` en su propio `router-outlet`. Para probarlas, abre `/admin/perfumes`, pulsa **Nuevo producto** o edita una fila. Las rutas `/admin/perfumes/nuevo` y `/admin/perfumes/editar/:id` comparten el formulario. También existen `/admin/promociones`, `/admin/promociones/packs` y `/admin/pedidos`. Si falta la sesión, el guard redirige a `/cuenta` y conserva el destino en `volver`. Los clientes pueden comprar sin crear una cuenta.

## Recorrido de una petición

Al editar un perfume, `FormularioComponent` lee el parámetro `id`, consulta el producto y rellena un formulario reactivo creado con `FormBuilder`. Al guardar, valida los campos y obtiene los datos con `getRawValue()`. `ProductoService` usa `HttpClient` y devuelve observables para consultar, crear, modificar y eliminar perfumes. En desarrollo, `angular.json` configura `proxy.json` para reenviar las solicitudes de `/api` del puerto 4200 a Spring Boot en el 8080.

CatalogoController valida el objeto Datos. CatalogoService busca las referencias existentes y guarda el producto dentro de una transacción. Los repositorios Spring Data JPA ejecutan las operaciones sobre MySQL. Al volver, Angular solicita la lista actualizada. El catálogo usa una consulta JPQL con EntityGraph para traer las relaciones antes de cerrar la transacción.

| Método | Ruta | Uso |
|---|---|---|
| GET | /api/packs | Packs activos con identificadores y nombres de perfumes |
| POST | /api/packs | Crear con nombre, ocasion y productoIds (tres identificadores distintos) |
| PUT, DELETE | /api/packs/{id} | Modificar o retirar un pack |
| GET | /api/productos | Catálogo público |
| GET | /api/productos/{id} | Ficha de un perfume, devuelve 404 si no existe |
| GET | /api/categorias y /api/etiquetas | Opciones del catálogo y del formulario |
| POST | /api/productos | Crear, devuelve 201 |
| PUT | /api/productos/{id} | Actualizar, devuelve 200 |
| DELETE | /api/productos/{id} | Eliminar, devuelve 204 |
| GET, POST | /api/promociones | Consultar y crear descuentos |
| PUT, DELETE | /api/promociones/{id} | Editar o eliminar una promoción |
| POST | /api/pedidos | Registrar el carrito y devolver el pedido con código 201 |
| GET | /api/pedidos | Listar pedidos con detalles para el administrador |
| PUT, DELETE | /api/pedidos/{id} | Cambiar estado o eliminar |
| GET | /api/sesion | Consultar usuario autenticado |

Ejemplo de POST o PUT con identificadores de una base nueva

```json
{"nombre":"Lima","precio":29.90,"stock":8,"categoriaId":1,"etiquetaIds":[1,2],"descripcion":"Notas cítricas","marca":"Ejemplo","imagen":"/perfume-00.svg"}
```

Spring Security exige sesión de administrador para los cambios del panel y para listar pedidos. La tienda permite registrar compras sin iniciar sesión, con protección CSRF. GET /api/csrf prepara la cookie XSRF-TOKEN. Angular envía su valor como cabecera X-XSRF-TOKEN para operaciones de escritura. POST /api/login recibe username y password como formulario. Spring compara la clave con el hash BCrypt de usuario y devuelve 204 o 401. Tras entrar se renueva el token con GET /api/csrf. POST /api/logout cierra la sesión. Usa HTTPS y configuración de producción antes de exponer el sistema a Internet.

## Relaciones para la exposición

- Producto → Ficha es OneToOne. La ficha contiene marca, descripción e imagen. Se guarda y elimina junto al producto.
- Categoria → productos es OneToMany. Producto → categoria es ManyToOne. JsonIgnore evita recursión al serializar.
- Producto ↔ Etiqueta es ManyToMany por producto_etiqueta. Borrar un producto conserva las etiquetas compartidas.
- Pack ↔ Producto es ManyToMany por `pack_producto`. La columna `posicion` determina el orden de los perfumes.

## Pruebas de extremo a extremo

Con los servidores activos, Python y ADMIN_PASSWORD exportada, ejecuta desde la raíz en un entorno virtual de pruebas

```sh
python -m pip install playwright
python -m playwright install chromium
python pruebas/crud.py
python pruebas/pedidos.py
python pruebas/catalogo.py
python pruebas/rutas.py
python pruebas/packs.py
```

Usa una base de desarrollo con al menos un producto disponible. La prueba añade a la bolsa, inicia sesión, crea un producto temporal, lo edita, lo elimina y sale. Puedes definir CHROMIUM con la ruta de un navegador instalado.

La segunda prueba crea un perfume y una promoción, compra dos unidades como visitante, verifica el descuento y comprueba el estado del pedido y la reposición del stock. Al terminar elimina los registros de prueba.

La tercera prueba requiere los productos de ejemplo con stock y precios iniciales. Comprueba ambas cuadrículas, un pedido mixto, el descuento, la reposición del inventario y el contenido del enlace. Las pruebas de compra interceptan WhatsApp para evitar envíos reales.

La cuarta prueba verifica la navegación sin recargas, los filtros, el historial, las fichas por identificador, la persistencia del carrito, el acceso a una ruta protegida después de iniciar sesión y las páginas inexistentes.

La quinta prueba requiere al menos cuatro perfumes con stock. Verifica los permisos del administrador, la creación, edición y retirada de un pack, el rechazo de perfumes repetidos y el bloqueo de un pedido si cambió el contenido del pack.
