//PASO PARA ALMACENAR LA LISTA DE TAREAS.


import React, { useState, useEffect } from "react";// 1. Importamos los hooks useState y useEffect
import { View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage'; //Para almacenar la lista

export default function App() {
    // 2. Inicializamos el estado con el array que ya tenías
    const [listaTareas, setListaTareas] = useState([]);
    //         { title: 'Pasear el perro', done: false },
    //         { title: 'Pasear el gato', done: false }
    // ]);

    // Guardar lo que el usuario escribe en el input
    const [textoNuevaTarea, setTextoNuevaTarea] = useState('');

    // Si vale null: estamos agregando. 
    // Si vale un número (0, 1, 2...): estamos editando esa tarea.
    const [indexEnEdicion, setIndexEnEdicion] = useState(null);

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

    // Función asíncrona para recuperar los datos al abrir la app
    const cargarTareasGuardadas = async () => {
        try {
            // 1. Leemos el string puro del disco duro
            const datosContenedor = await AsyncStorage.getItem('@mis_tareas_v1');

            // 2. Si existía algo guardado previamente, lo restauramos
            if (datosContenedor !== null) {
                const arrayParseado = JSON.parse(datosContenedor);
                // Al hacer setListaTareas(arrayParseado), el set fija el valor de listaTareas y ahora tendremos el array de Tareas en la RAM , asociadas al useState.
                setListaTareas(arrayParseado); // Pasamos los datos a la RAM (useState)
            }
        } catch (error) {
            console.error("Error al cargar desde el dispositivo:", error);
        }
    };

    // --- OPERACIÓN: AGREGAR (Create) ---
    const agregarTarea = () => {
        if (textoNuevaTarea.trim() === '') return; // Evita añadir textos vacíos

        const nueva = {
            title: textoNuevaTarea,
            done: false
        };

        // REGLA DE ORO EN REACT: Nunca uses .push(). El estado es inmutable.
        // Usamos el operador spread (...) para crear un array nuevo con todo lo anterior + la nueva.
        setListaTareas([...listaTareas, nueva]);
        setTextoNuevaTarea(''); // Limpiamos el input
    };

    // --- OPERACIÓN: BORRAR (Delete usando el Index) ---
    const eliminarTarea = (indexParaBorrar) => {
        // El método .filter() crea un array nuevo excluyendo el índice que seleccionamos
        const listaFiltrada = listaTareas.filter((item, index) => index !== indexParaBorrar);
        setListaTareas(listaFiltrada);
        guardarEnDispositivo(listaFiltrada);

    };

    const prepararEdicion = (indexSeleccionado) => {
        console.log('Index :' + indexSeleccionado);

        // 1. Buscamos el texto de la tarea que el usuario tocó
        const tareaAEditar = listaTareas[indexSeleccionado];

        // 2. ¡MÁGICA! Metemos ese texto en el input usando su propio SET
        setTextoNuevaTarea(tareaAEditar.title);

        // 3. Guardamos el índice para saber QUÉ fila estamos modificando en el useStage
        setIndexEnEdicion(indexSeleccionado);
    };

    const modificarTarea = (item, indexParaModificar) => {
        console.log(item.title);
    }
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

    function renderItem({ item, index }) {
        return (
            <View style={styles.taskItem}>
                <Text style={styles.text}>{item.title}</Text>
                <View style={styles.updateDeleteContainer}>
                    <TouchableOpacity onPress={() => prepararEdicion(index)}>
                        <Text style={styles.modificationText}>✏️</Text>
                    </TouchableOpacity>


                    {/* Botón para borrar */}
                    <TouchableOpacity onPress={() => eliminarTarea(index)}>
                        <Text style={styles.deleteText}>❌</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    /* AQUI VAN LOS useEffect - Antes del renderizado   */
    // En cargarTareaGuardadas asignamos las tareas al useState listaTareas
    React.useEffect(() => {
        cargarTareasGuardadas();
    }, []);

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Mis Tareas</Text>

            <View style={styles.inputContainer}>
                <TextInput
                    style={styles.textInput}
                    placeholder="Nueva tarea..."
                    value={textoNuevaTarea}
                    onChangeText={(texto) => setTextoNuevaTarea(texto)} // Guarda el texto dinámicamente
                />

                <TouchableOpacity style={indexEnEdicion == null ? styles.addButton : styles.updateButton} onPress={guardarTarea}>
                    {/* Si indexEnEdicion NO es null, muestra "Guardar", si es null muestra "Agregar" */}
                    <Text style={indexEnEdicion == null ? styles.whiteText : styles.blackText}>
                        {indexEnEdicion !== null ? "UPDATE" : "CREAR"}
                    </Text>
                </TouchableOpacity>
            </View>

            {/* 3. Ahora el origen de datos de la FlatList es el ESTADO */}
            <FlatList
                data={listaTareas}
                renderItem={renderItem}
                keyExtractor={(item, index) => index.toString()}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, paddingTop: 30, paddingHorizontal: 5, backgroundColor: '#fff' },
    title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
    inputContainer: { flexDirection: 'row', marginBottom: 20, justifyContent: 'space-between' },
    updateDeleteContainer: { flexDirection: 'row', gap: 5, justifyContent: 'center', alignItems: 'center', marginRight: 1 },
    textInput: { borderWidth: 1, borderColor: '#ccc', width: '70%', padding: 10, borderRadius: 5 },
    addButton: { backgroundColor: '#058d27', width: '25%', justifyContent: 'center', alignItems: 'center', borderRadius: 5 },
    updateButton: { backgroundColor: '#e9cf07', width: '25%', justifyContent: 'center', alignItems: 'center', borderRadius: 5 },

    whiteText: { color: '#f0e6e6', fontWeight: 'bold' },
    blackText: { color: 'black', fontWeight: 'bold' },
    taskItem: { flexDirection: 'row', justifyContent: 'space-between', padding: 15, backgroundColor: '#d4ecfa', borderRadius: 5, marginBottom: 10 },
    text: { fontSize: 16, width: '80%' },
    deleteText: { color: 'red', fontWeight: 'bold', borderColor: 'purple', borderWidth: 1, borderRadius: 3, padding: 3 },
    modificationText: { color: 'blue', fontWeight: 'bold', borderColor: 'purple', borderWidth: 1, borderRadius: 3, padding: 3 }
});