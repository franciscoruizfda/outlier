# Panel "Outlier Edición" para Premiere (prueba mínima)

Panel propio en formato CEP (el mismo de los paneles que se instalan copiando una carpeta). Esta primera versión
solo prueba una cosa: insertar un MOGRT en la secuencia abierta y escribirle el texto.

## Instalar (una vez)
1. Copiá la carpeta `premiere-panel` entera a
   `C:\Users\<tu usuario>\AppData\Roaming\Adobe\CEP\extensions\` y renombrala `com.outlier.edicion`.
2. Como el panel no está firmado, Premiere necesita el modo de desarrollo de paneles. En el Editor del Registro,
   en `HKEY_CURRENT_USER\Software\Adobe\CSXS.12` (y `CSXS.11` si existe), creá el valor de cadena
   `PlayerDebugMode` con el dato `1`. Es el ajuste que documenta Adobe para paneles en desarrollo.
   Ojo: con ese ajuste Premiere carga cualquier panel sin firmar que haya en la carpeta de extensiones, no solo
   este. La alternativa es firmar el panel con un certificado propio y no tocar el registro.
3. Cerrá y abrí Premiere. El panel aparece en Ventana > Extensiones > Outlier Edición.

## Probar
1. Abrí un proyecto con una secuencia y poné el cabezal donde quieras el texto.
2. "Ver estado" tiene que mostrar la versión de Premiere y el nombre de la secuencia.
0. Probá sobre una copia del proyecto, en una pista de video vacía.
3. Pegá la ruta de un `.mogrt` (por ejemplo Apple Text Animation 2), escribí un texto y apretá "Insertar".
4. El cuadro de abajo dice si lo insertó, en qué parámetro escribió el texto y la lista de parámetros del MOGRT.

Si algo falla, copiá lo que dice el cuadro y pasáselo al agente.
