# Crear el entorno de trabajo:

[Veamos como se crea aqui](iniciarProyecto.md)
Luego regresemos a este archivo.



# 🛠️ 1. ¿Qué es y cómo funciona AsyncStorage?
AsyncStorage es un sistema de almacenamiento simple, no relacional (clave-valor), y asíncrono que viene integrado en el ecosistema de Expo (a través del paquete expo-sqlite o @react-native-async-storage/async-storage).

## Dos reglas de oro de AsyncStorage:
**<u>Solo guarda Strings:</u>** 
No puedes meter un array de objetos directamente. Si tienes un array de tareas, primero tienes que transformarlo a texto usando JSON.stringify(), y cuando lo recuperes, transformarlo de vuelta con JSON.parse().

**<u>Es Asíncrono:**</u> 
Guardar en el disco duro del teléfono toma milisegundos. JavaScript no puede quedarse congelado esperando a que el disco termine, así que `usamos las palabras clave async y await` para manejar esa espera sin travar la app.

## PUNTOS INTERESANTES DE LA TEORIA:
A la regunta:
¿Por qué estamos obligados a usar JSON.stringify() para guardar las tareas y JSON.parse() al recuperarlas de AsyncStorage?

Yo pensaba: 
En la base de datos, que entiendo es del tipo SQLite, ( No es como MongoDB que maneja clave-valor) solo se puede guardar strings y no formato JSON, por eso hay que convertir el JSON a string con SON.stringify() y al recuperarlos , que javaScript si maneja el Json , se reconvierten con JSON.parse() 

### CORRECCIONES IMPORTANTES A MI RESPUESTA:
Hay un par de conceptos cruzados que debemos ordenar:

🔍 La Corrección Técnica (MongoDB vs SQLite vs AsyncStorage)
MongoDB es una base de datos de Documentos (JSON/BSON). Ahí sí puedes meter objetos directamente sin convertirlos a texto.

SQLite es una base de datos Relacional (Tablas con filas y columnas).

AsyncStorage (que es lo que acabamos de instalar) no es MongoDB ni SQLite directo.
 En Android e iOS, por debajo, suele usar un archivo de texto plano o una tabla SQLite super simple, pero su comportamiento `para el programador es el de un sistema Clave-Valor (como el LocalStorage del navegador web)`.

Y aquí viene la gran verdad: AsyncStorage solo entiende texto puro (strings). No sabe lo que es un array, ni lo que es un objeto, ni lo que es un número.

#### El porqué de la conversión (Explicado al detalle)
Si tú intentaras guardar tu listaTareas (que es un array de objetos) directamente en el disco duro del teléfono sin convertirlo, JavaScript intentaría transformarlo a texto por defecto y lo que se guardaría en el teléfono sería literalmente este texto inútil:
"[object Object],[object Object]"

¡Los datos reales se destruirían!

JSON.stringify(listaTareas): 
Toma el array de objetos vivos y lo "congela" en un string de texto plano que emula la estructura JSON (por ejemplo: '[{"title":"Pasear el perro","done":false}]'). Al ser un string común y corriente, AsyncStorage dice: "¡Perfecto, esto sí lo puedo guardar en el disco duro!".

JSON.parse(datosCargados):
Cuando la app se vuelve a abrir, recuperamos ese string congelado del disco duro. Pero claro, con un string no podemos usar .filter(), ni .map(), ni añadirle tareas. Así que JSON.parse() rompe el cascarón de texto y lo vuelve a transformar en un array de objetos real que JavaScript y el useState de React pueden manipular en la memoria RAM.

# 🛠️ [IMPLEMENTACION DE ARCHIVO AppListaDinamicaCRUD.js](./src/versionesApps/AppListaDinamicaCRUD.js)
Ahora que la teoría está cristalina, vamos a implementar esto en tu archivo de la última versión del CRUD local (el que metiste en src/versionesApps/AppListaDinamicaCRUD.js).

1. Abre ese archivo, ( src/versionesApps/AppListaDinamicaCRUD.js) donde usaremos la base de datos. 
2. importar la librería arriba del todo, justo abajo de los imports de React y React Native:

---
```js
import AsyncStorage from '@react-native-async-storage/async-storage';
```
---

3. Crearemos dos funciones asíncronas para conectarlas con los botones de Crear, Modificar y Borrar. 

* Vamos a estructurar las dos funciones asíncronas dentro del componente App, justo arriba de tu lógica actual (antes de agregarTarea).
*Como estas funciones interactúan con el hardware del teléfono (el disco duro), tardan un tiempo en responder. Por eso las declaramos como funciones asíncronas usando la palabra clave async antes de los paréntesis, y await antes de la orden.

3.1. 💾 Función 1: Guardar en el dispositivo (Escribir)
Esta función recibirá la lista actualizada de tareas, la congelará en un string y la mandará al almacenamiento bajo una clave que inventemos, por ejemplo, '@mis_tareas_v1'.

Copia y pega esta función debajo de tus useState:

---
```js
// Función asíncrona para grabar los datos físicamente
const guardarEnDispositivo = async (listaParaGuardar) => {
    try {
        // 1. Convertimos el Array de objetos a Texto Puro (String)
        const stringJson = JSON.stringify(listaParaGuardar);
        
        // 2. Lo guardamos en el disco duro del móvil
        await AsyncStorage.setItem('@mis_tareas_v1', stringJson);
    } catch (error) {
        console.error("Error al guardar en el dispositivo:", error);
    }
};
```
---

3.2. 📥 Función 2: Cargar del dispositivo (Leer)
Esta función irá al almacenamiento al abrir la app, buscará si existe algo bajo la clave '@mis_tareas_v1', y si encuentra algo, lo descongelará para inyectarlo en el useState.

Copia y pega esta función justo debajo de la anterior:

```js
// Función asíncrona para recuperar los datos al abrir la app
const cargarTareasGuardadas = async () => {
    try {
        // 1. Leemos el string puro del disco duro
        const datosContenedor = await AsyncStorage.getItem('@mis_tareas_v1');
        
        // 2. Si existía algo guardado previamente, lo restauramos
        if (datosContenedor !== null) {
            const arrayParseado = JSON.parse(datosContenedor);
            setListaTareas(arrayParseado); // Pasamos los datos a la RAM (useState)
        }
    } catch (error) {
        console.error("Error al cargar desde el dispositivo:", error);
    }
};
```
---

🛠️ Tu Reto de nivel Junior+
Ya tenemos las dos "tuberías" que conectan la RAM con el disco duro, pero todavía no están conectadas a tu aplicación.

Para que la función guardarEnDispositivo trabaje, necesitas llamarla dentro de tus funciones del CRUD local.

Intenta revisar tu función eliminarTarea actual. ¿Cómo crees que deberías modificarla para que, además de actualizar el estado con setListaTareas(listaFiltrada), también use la nueva función guardarEnDispositivo para asegurar que el borrado sea permanente? Pega aquí cómo dejarías esa función eliminarTarea modificada.

Hacer esto ES UN ERROR...

```js
// --- OPERACIÓN: BORRAR (Delete usando el Index) ---
        const eliminarTarea = (indexParaBorrar) => {
        // El método .filter() crea un array nuevo excluyendo el índice que seleccionamos
        const listaFiltrada = listaTareas.filter((item, index) => index !== indexParaBorrar);
        setListaTareas(listaFiltrada);
        guardarEnDispositivo(listaTareas);   
    };
```
El problema es hacerlo con listaTareas.

---
```js
guardarEnDispositivo(listaTareas); // ❌ ¡Peligro aquí!
```
---

El Misterio de la Actualización Asíncrona
Si lo dejas así, cuando borres una tarea, verás que desaparece de la pantalla, pero si cierras la app y la vuelves a abrir... ¡sorpresa, la tarea vuelve a aparecer! ¿Por qué?

En React, **la función modificadora del estado (setListaTareas) es asíncrona**. Esto significa que cuando tú ejecutas setListaTareas(listaFiltrada), React no cambia el valor de la variable listaTareas de inmediato en esa misma línea. Le dice a la computadora: "Oye, en el próximo renderizado, actualízame esta lista".

Por lo tanto, cuando la ejecución del código pasa a la siguiente línea (guardarEnDispositivo(listaTareas)), la variable listaTareas todavía tiene el array viejo con la tarea que acabas de borrar. Estás mandando a guardar al disco duro la lista antes del borrado.

**La Solución Correcta**
Para solucionarlo, debes pasarle a la función de almacenamiento el contenedor que ya tiene el cálculo limpio y filtrado, es decir: listaFiltrada.

Tu función debe quedar así:

---
```js
const eliminarTarea = (indexParaBorrar) => {
    // 1. Calculamos la nueva lista en una constante limpia
    const listaFiltrada = listaTareas.filter((item, index) => index !== indexParaBorrar);
    
    // 2. Le decimos a la RAM que actualice la pantalla en el siguiente render
    setListaTareas(listaFiltrada);
    
    // 3. Pasamos la constante ya filtrada directamente al disco duro
    guardarEnDispositivo(listaFiltrada); // ◄--- ¡Esta es la clave!
};
```
---
Al pasarle listaFiltrada, nos aseguramos de que el disco duro reciba la información en tiempo real, sin esperar a que React termine de procesar el estado.

🎯 Siguiente Paso
Sabiendo esto, modifica ahora tu función guardarTarea (la que usamos tanto para Crear como para Modificar).

Aplica esta misma lógica: busca los dos puntos dentro de esa función donde haces setListaTareas (el bloque del if de edición y el else de creación) y añade la llamada a guardarEnDispositivo pasándole el array correcto en cada caso.

**CODIGO CON DETALLES PARA GUARDAR ( NO USAR )**

```js
const guardarTarea = () => {
        if (textoNuevaTarea.trim() === '') return;

        if (indexEnEdicion !== null) {
            // ---- LÓGICA DE ACTUALIZACIÓN (UPDATE) ----
            // 1. Creamos una copia del array actual (Inmutabilidad)
            const listaModificada = [...listaTareas];

            // 2. Modificamos el título del elemento específico usando el index guardado
            listaModificada[indexEnEdicion].title = textoNuevaTarea;
            // 3. Reemplazamos el estado de la lista con la copia modificada
            setListaTareas(listaModificada);
            guardarEnDispositivo(listaModificada);
            // 4. Limpiamos el faro de edición para regresar al "Modo Creación"
            setIndexEnEdicion(null);
        } else {
            // ---- LÓGICA DE AGREGAR (La que ya tenías) ----

            const nueva = { title: textoNuevaTarea, done: false };

            setListaTareas([...listaTareas, nueva]);
            listaParaGuardar([...listaTareas, nueva]); // Creamos una lista en memeoria "rapida" para guardarla y no tomarla del useStage, por ser Async
            guardarEnDispositivo(listaParaGuardar);

        }
        // Al final, en ambos casos, limpiamos el input
        setTextoNuevaTarea('');
    }; 
```
---
**Vamos a analizar lo que pasó en este fragmento:**  ( Por qué no usarlo? )

---
```js
// ❌ Código con un pequeño tropiezo sintáctico:
const nueva = { title: textoNuevaTarea, done: false };
setListaTareas([...listaTareas, nueva]);

listaParaGuardar([...listaTareas, nueva]); // ◄--- Aquí estás intentando "ejecutar" una constante como si fuera una función
guardarEnDispositivo(listaParaGuardar);
```
---

### 🔍 ¿Qué ha pasado ahí?
Al escribir listaParaGuardar([...]), JavaScript piensa que listaParaGuardar es una función que estás intentando ejecutar, y como no la has definido antes con un const, la app te va a lanzar un error de tipo ReferenceError: listaParaGuardar is not restricted/defined.

### 🛠️ La forma limpia y profesional de hacerlo
Para guardar esa "lista en memoria rápida" (que técnicamente los desarrolladores llamamos crear una constante local), simplemente declaras la constante con el signo `=` y luego se la pasas a la función.

Mira qué limpio queda el bloque else:

---
```js
} else {
    // ---- LÓGICA DE AGREGAR ----
    const nueva = { title: textoNuevaTarea, done: false };
    
    // 1. Creamos la "lista rápida" en una constante limpia combinando lo viejo y lo nuevo
    const listaParaGuardar = [...listaTareas, nueva];
    
    // 2. Le pasamos esa constante a la pantalla (RAM)
    setListaTareas(listaParaGuardar);
    
    // 3. Le pasamos esa misma constante idéntica al disco duro (Almacenamiento)
    guardarEnDispositivo(listaParaGuardar);
}
```
---

Al empaquetar [...listaTareas, nueva] dentro de `listaParaGuardar`, te evitas repetir código y te aseguras al 100% de que tanto la interfaz como el almacenamiento reciben exactamente el mismo array de datos al mismo milisegundo.


## AQUI EL CODIGO COMPLETO-CORRECTO DE LA FUNCION guardarTarea

```js
const guardarTarea = () => {
        if (textoNuevaTarea.trim() === '') return;

        if (indexEnEdicion !== null) {
            // ---- LÓGICA DE ACTUALIZACIÓN (UPDATE) ----

            // 1. Creamos una copia del array actual (Inmutabilidad)
            const listaModificada = [...listaTareas];

            // 2. Modificamos el título del elemento específico usando el index guardado
            listaModificada[indexEnEdicion].title = textoNuevaTarea;

            // 3. Reemplazamos el estado de la lista con la copia modificada
            setListaTareas(listaModificada);
            guardarEnDispositivo(listaModificada);

            // 4. Limpiamos el faro de edición para regresar al "Modo Creación"
            setIndexEnEdicion(null);

        } else {
            // ---- LÓGICA DE AGREGAR (La que ya tenías) ----
            const nueva = { title: textoNuevaTarea, done: false };

            const listaParaGuardar = [...listaTareas, nueva]; // Creamos una lista en la propia memoria para evitar la asincronia.
            
            setListaTareas(listaParaGuardar);
            
            guardarEnDispositivo(listaParaGuardar);
        }

        // Al final, en ambos casos, limpiamos el input
        setTextoNuevaTarea('');
    };
```

## 🏁 ¡Último paso del engranaje! - CARGAR LA LISTA DE TAREAS DESDE EL DISCO DEL MOVIL A LA MEMORIA
Ya tenemos el sistema guardando de forma permanente cada vez que creas, modificas o borras una tarea. `Solo nos falta el disparador automático para que, al abrir la app de cero, lea el disco duro`.

Busca en tu archivo un lugar suelto dentro del componente (puede ser justo arriba del return del JSX) e 
**implementa el Hook useEffect:**

Paso 1. Importacion de useEffect 
En la zona de importaciones lo incluimos:

---
```js
import React, { useState, useEffect } from "react";
```
---


---
```JS
// Añade este import arriba si no lo tenías junto a useState:
// import React, { useState, useEffect } from "react";

React.useEffect(() => {
    cargarTareasGuardadas();
}, []);
```

🧪 ¡Hora de probar tu creación!
Corrige el bloque else de tu función guardarTarea.

Añade el useEffect para activar la lectura inicial.

Guarda los cambios y mira tu móvil.

Escribe un par de tareas nuevas (ej: "Aprender AsyncStorage", "Dominar useEffect").

Cierra por completo la aplicación Expo Go en tu móvil (mátala desde el administrador de aplicaciones del teléfono).

Vuelve a abrir Expo Go y entra a tu proyecto.
