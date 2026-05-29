# useEffect

## 🎭 ¿Por qué se llama useEffect? (El origen del nombre)
En el mundo de la programación funcional, las funciones ideales son puras: reciben un dato, lo transforman y devuelven HTML/JSX, sin alterar nada del mundo exterior.

Sin embargo, las aplicaciones reales necesitan hacer cosas que escapan de ese control directo de React. A esas acciones "externas" se les llama matemáticamente **Efectos Secundarios (en inglés, Side Effects)**.

### ¿Qué cosas se consideran un "Efecto Secundario"?

* Ir a leer o escribir datos en el disco duro del móvil (AsyncStorage).

* Traer información de internet mediante una API (fetch).

* Configurar un temporizador (setInterval).

Por lo tanto, el nombre useEffect significa literalmente: "Oye React, quiero que uses/ejecutes este Efecto Secundario en un momento controlado, fuera del flujo normal de renderizado".

## 🎬 ¿Qué sucede "detrás del telón"? (Paso a Paso)
Cuando abres tu aplicación en el móvil, ocurre una coreografía milimétrica en milisegundos:

[Paso 1: Nace la App] ➔ listaTareas = [] 
         ⬇
[Paso 2: Renderizado] ➔ React pinta la pantalla en blanco (o vacía)
         ⬇
[Paso 3: El Broche]   ➔ Termina el renderizado ➔ Se dispara el useEffect()
         ⬇
[Paso 4: Asincronía]  ➔ cargarTareasGuardadas() va al disco duro
         ⬇
[Paso 5: Mutación]    ➔ setListaTareas(datos) ➔ ¡Forzar RE-RENDERIZADO!
         ⬇
[Paso 6: Éxito]       ➔ React vuelve a pintar la pantalla con tus tareas guardadas

El renderizado inicial: React lee tu componente de arriba a abajo. Al llegar al useState([]), crea la cajita en la memoria RAM vacía. Luego se salta el useEffect (no lo ejecuta todavía) y va directo al return para pintar la interfaz. En ese microsegundo, el usuario ve la aplicación vacía.

El montaje del componente: Una vez que la pantalla se ha pintado con éxito por primera vez en el teléfono, React dice: "Ya terminé de renderizar. Ahora voy a revisar si hay efectos pendientes".

La inspección de dependencias: React mira los corchetes vacíos [] de tu useEffect. Esos corchetes son el "freno de mano". Al verlos vacíos, React sabe que solo debe ejecutar este código una única vez en toda la vida útil de la pantalla (al nacer/montarse).

El hilo secundario: Se ejecuta cargarTareasGuardadas(). Como tiene un await, JavaScript abre un hilo secundario para ir a buscar los datos al disco duro sin congelar el móvil.

El contraataque: Cuando el disco duro responde, se ejecuta setListaTareas(arrayParseado). Al cambiar el estado, React se activa inmediatamente, borra la pantalla anterior, ejecuta un segundo renderizado y el usuario ve aparecer sus tareas mágicamente.

📌 ¿Dónde colocarlo exactamente en el archivo?
Tu intuición es totalmente correcta: El mejor sitio para colocar el useEffect es justo antes del return de renderizado.

La estructura anatómica perfecta de un componente en React (y la que busca cualquier senior en una revisión de código) debe seguir este orden estricto de arriba a abajo:

```jsx
export default function App() {
    // 1. LOS ESTADOS (useState) - Siempre arriba del todo
    const [listaTareas, setListaTareas] = useState([]);
    const [textoNuevaTarea, setTextoNuevaTarea] = useState('');

    // 2. LAS FUNCIONES DE ALMACENAMIENTO (AsyncStorage)
    const guardarEnDispositivo = async (lista) => { ... };
    const cargarTareasGuardadas = async () => { ... };

    // 3. LAS FUNCIONES DE LA INTERFAZ (Tu lógica CRUD)
    const guardarTarea = () => { ... };
    const eliminarTarea = (index) => { ... };

    // 4. LOS DISPARADORES AUTOMÁTICOS (useEffect) - Justo antes de pintar
    React.useEffect(() => {
        cargarTareasGuardadas();
    }, []);

    // 5. EL RENDERIZADO (JSX) - Al final de todo el archivo
    return (
        <View style={styles.container}>
            {/* Tu hermosa interfaz aquí */}
        </View>
    );
}
```
---
¿Por qué este orden?
Porque cuando el useEffect se ejecute y llame a cargarTareasGuardadas(), JavaScript leerá el archivo y la función ya existirá en las líneas superiores. Si lo pusieras al revés (el useEffect arriba de las funciones), JavaScript se quejaría diciendo que estás intentando llamar a algo que aún no ha sido creado.

