## Crear un Proyecto con template blank
En la carpeta principal ( donde he colocado todos los proyectos ) abrimos la terminal y ejecutamos:

`npx create-expo-app@latest 04_listaTareaPersistente --template blank`

Al correrlo pregunta si elegimos el sdk54 que es el entorno para Expo GO.
Bajamos con la flecha hasta el 54 `[enter]`
![alt text](image.png)

Para hacer lo mismo que lo anterior se puede forzar directamente con: ( en vez de latest se usa @54)

`npx create-expo-app@54 04_ListaTareasPersistente --template blank`

(Al ponerle @54, obligamos a Expo a descargar la versión clásica exacta compatible con del móvil, y con el --template blank nos aseguramos de que cree el App.js en la raíz sin carpetas como app ó scripts.

Ahora veremos a App.js en la raiz. ( eso es debido a la version y al colocar --template blank)
![alt text](image-1.png)


## Instalar AsyncStorage para el SDK 54
Entra en la carpeta del Proyecto creado (ejemplo: 04_ListaTareasPersistente ) y corremos en la terminal:

`npx expo install @react-native-async-storage/async-storage`

(Este comando es genial porque detecta que estás en el SDK 54 e instala la versión exacta de AsyncStorage de ese año, evitando cualquier conflicto de dependencias).

Al culminar la instalacion la terminal puede indicar que hay vulnerabilidades pero no le hacemos caso.

Son vulnerabilidades de herramientas de desarrollo, no de tu app: npm audit analiza absolutamente todo lo que tienes descargado en node_modules. La inmensa mayoría de esas "vulnerabilidades moderadas" están en paquetes secundarios que usa el compilador en tu ordenador para empaquetar la app, pero nunca viajan al teléfono del usuario final.

El peligro de `npm audit fix --force`: **Nunca ejecutes ese comando** en un proyecto de Expo. Si lo haces, npm empezará a actualizar librerías internas a lo loco para corregir esas advertencias de seguridad y **romperá la compatibilidad con el SDK 54** que acabamos de configurar con tanto cuidado, obligándote a empezar de cero otra vez.

Mientras la consola nos deje compilar y haya un error rojo que bloquee la terminal, podemos ignorar ese aviso.



