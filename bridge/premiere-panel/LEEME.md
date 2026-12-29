# Panel "Outlier Edición" para Premiere (versión 0.2)

Panel propio en formato CEP (el mismo de los paneles que se instalan copiando una carpeta). Conecta al agente de
edición con el Premiere que tenés abierto: el agente le deja órdenes en una carpeta, el panel las hace en
Premiere y le devuelve el resultado. No abre puertos ni usa internet.

Esta versión está sin probar dentro de Premiere: la lógica se probó contra un Premiere simulado. La primera
prueba real es la tuya.

## Qué puede hacer el agente con el panel
- Ver qué proyecto y qué secuencia tenés abiertos.
- Leer la secuencia abierta: clips, pistas, efectos y marcadores. Sirve para aprender de lo que hiciste o corregiste.
- Importar archivos al proyecto, en una carpeta "Outlier".
- Poner un video o un audio en una pista y un segundo exactos. No pisa lo que haya, salvo que se le pida.
- Importar la secuencia que arma el agente (XML) y abrirla.
- Insertar un MOGRT y escribirle el texto.
- Poner marcadores, mover el cabezal y exportar un cuadro.

No puede guardar, cerrar ni borrar nada. Aun así, las pruebas van sobre una copia del proyecto o sobre una
secuencia nueva, nunca sobre tu secuencia original.

## Instalar (una vez, lo hacés vos)
1. Copiá la carpeta `premiere-panel` entera a
   `C:\Users\<tu usuario>\AppData\Roaming\Adobe\CEP\extensions\` y renombrala `com.outlier.edicion`.
   Si ya tenías la versión anterior, reemplazala.
2. Como el panel no está firmado, Premiere necesita el modo de desarrollo de paneles. En el Editor del Registro,
   en `HKEY_CURRENT_USER\Software\Adobe\CSXS.12` (y también en `CSXS.11` o `CSXS.13` si existen), creá el valor de
   cadena `PlayerDebugMode` con el dato `1`. Es el ajuste que documenta Adobe para paneles en desarrollo.
   Ojo: con ese ajuste Premiere carga cualquier panel sin firmar que haya en la carpeta de extensiones, no solo
   este. La alternativa es firmar el panel con un certificado propio y no tocar el registro.
3. Cerrá y abrí Premiere. El panel aparece en Ventana > Extensiones > Outlier Edición.

## Primera prueba
1. Abrí una copia de un proyecto, con una secuencia abierta.
2. En el panel apretá "Ver estado". Tiene que mostrar la versión de Premiere y el nombre de la secuencia.
3. Apretá "Conectar". La luz se pone verde y dice "esperando órdenes". La carpeta de órdenes por defecto es
   `D:\Outlier\Trabajos\_panel`.
4. Avisale al agente que está conectado. Va a pedir primero el estado y la lectura de la secuencia, que no cambian
   nada, y después una prueba chica en una pista vacía.

Si el panel no aparece en el menú, o si algo falla, copiá lo que dice el cuadro de abajo y pasáselo al agente.

## Actualizar
Cuando el agente cambie el panel, se reemplaza la carpeta `com.outlier.edicion` por la nueva y se cierra y abre
el panel (o Premiere).
