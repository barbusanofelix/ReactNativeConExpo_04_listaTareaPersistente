import React, { useState } from "react"; // 1. Importamos el Hook
import { View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet } from 'react-native';

export default function App() {
    // 2. Inicializamos el estado con el array que ya tenías
    const [listaTareas, setListaTareas] = useState([
        { title: 'Pasear el perro', done: false },
        { title: 'Pasear el gato', done: false }
    ]);

    // Guardar lo que el usuario escribe en el input
    const [textoNuevaTarea, setTextoNuevaTarea] = useState('');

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
    };

    function renderItem({ item, index }) {
        return (
            <View style={styles.taskItem}>
                <Text style={styles.text}>{item.title}</Text>
                {/* Botón para borrar */}
                <TouchableOpacity onPress={() => eliminarTarea(index)}>
                    <Text style={styles.deleteText}>❌</Text>
                </TouchableOpacity>
            </View>
        );
    }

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
                <TouchableOpacity style={styles.addButton} onPress={agregarTarea}>
                    <Text style={styles.whiteText}>Agregar</Text>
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
    container: { flex: 1, paddingTop: 50, paddingHorizontal: 20, backgroundColor: '#fff' },
    title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
    inputContainer: { flexDirection: 'row', marginBottom: 20, justifyContent: 'space-between' },
    textInput: { borderWidth: 1, borderColor: '#ccc', width: '70%', padding: 10, borderRadius: 5 },
    addButton: { backgroundColor: '#5897fb', width: '25%', justifyContent: 'center', alignItems: 'center', borderRadius: 5 },
    whiteText: { color: '#fff', fontWeight: 'bold' },
    taskItem: { flexDirection: 'row', justifyContent: 'space-between', padding: 15, backgroundColor: '#f9f9f9', borderRadius: 5, marginBottom: 10 },
    text: { fontSize: 16 },
    deleteText: { color: 'red', fontWeight: 'bold' }
});