# Conectar la página de la fiesta con tu Google Drive

Esto se hace una sola vez, desde una computadora, con la cuenta de Google donde querés que lleguen las fotos. Tarda unos 10 minutos.

## Qué vas a tener al final

- Una carpeta en tu Drive llamada **Fotos de los 15 de Maite**, donde caen todas las fotos de la fiesta.
- Una planilla de Google con cuatro pestañas:
  - **Fotos**: quién subió cada foto y a qué hora.
  - **Canciones**: los temas que le piden al DJ. El DJ puede tenerla abierta en su celular.
  - **Mensajes**: los mensajes para Maite.
  - **Mesas**: acá cargás vos los invitados y su mesa, para que cada uno la busque.

## Pasos

1. Entrá a [sheets.new](https://sheets.new) para crear una planilla nueva. Ponele de nombre "Fiesta de Maite".
2. En el menú de arriba, andá a **Extensiones > Apps Script**. Se abre una pestaña nueva con un editor de código.
3. Borrá todo lo que aparece en el editor y pegá el contenido completo del archivo [Codigo.gs](Codigo.gs).
4. Tocá el ícono de guardar (el disquete).
5. Arriba, al lado de "Ejecutar", elegí la función **preparar** y tocá **Ejecutar**.
   - Google te va a pedir permisos: tocá **Revisar permisos**, elegí tu cuenta.
   - Si aparece "Google no verificó esta app", tocá **Configuración avanzada** y después **Ir a (nombre del proyecto)**. Es normal: el código es tuyo y solo vos lo usás.
   - Aceptá los permisos de Drive y Hojas de cálculo.
6. Volvé a la planilla: vas a ver las pestañas Fotos, Canciones, Mensajes y Mesas. En tu Drive va a aparecer la carpeta de fotos.
7. En el editor de Apps Script, arriba a la derecha: **Implementar > Nueva implementación**.
   - En "Seleccionar tipo" (el engranaje), elegí **Aplicación web**.
   - **Ejecutar como:** Yo.
   - **Quién tiene acceso:** Cualquier persona.
   - Tocá **Implementar**.
8. Copiá la **URL de la aplicación web** (empieza con `https://script.google.com/` y termina en `/exec`) y pasásela a Claude para que la conecte con la página.

## Cargar las mesas

En la pestaña **Mesas**, una persona o familia por fila:

| Nombre y apellido | Mesa |
|---|---|
| Familia Pérez | 3 |
| Lucía Gómez | 7 |

Los invitados pueden buscar por nombre o por apellido, con o sin tildes.

## Cosas para saber

- El límite de 10 fotos se cuenta **por celular**. Alguien que sepa podría saltarlo borrando los datos del navegador o usando otro teléfono.
- La dirección `/exec` queda escrita en la página, que es pública. Cualquiera que la encuentre podría mandar fotos o mensajes; si pasa algo raro, se puede borrar desde la planilla o el Drive.
- Si cambiás el código después, tenés que hacer **Implementar > Administrar implementaciones > editar (lápiz) > Versión: nueva** para que se actualice.
