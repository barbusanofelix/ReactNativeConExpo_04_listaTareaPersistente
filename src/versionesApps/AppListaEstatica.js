// Es la version original
// Se maneja una lista de tareas estatica.

// Sesion importaciones
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList
} from 'react-native';

// seccion definir la lista de tareas estaticas.
const tasks = [
  { title: 'Pasear el perro', done: false, date: new Date() },
  { title: 'Pasear el gato', done: false, date: new Date() }
];

// Sesion funcion principal App.
// Se encarga de contener las funciones de generar el Alert de la tarea seleccionada
// La funsion de renderItem que dice como se renderiza cada item y que lleva incluido el render, que incluye el llamado a "manejarPresion" en la tarea que se seleccione.
// Tiene el retorno de la vista como tal: Lo que se renderiza.
export default function App() {

  // Esta función recibe el objeto "item" del elemento que fue presionado
  const manejarPresion = (tarea, index) => {
    alert(`Has seleccionado: ${tarea.title} / ${index}  `);
    // Aquí podrías cambiar el estado de 'done', borrarla, etc.
  };

  // renderItem tiene acceso a 'item' gracias a FlatList
  function renderItem({ item, index }) {
    return (
      <TouchableOpacity
        style={styles.taskItem}
        onPress={() => manejarPresion(item, index)} // Le pasamos el item actual
      >
        <Text style={styles.text}>{item.title}</Text>
        <Text style={styles.subtext}>Tocá para seleccionar</Text>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Mis Tareas</Text>

      <View style={styles.scrollContainer}>
        <FlatList
          renderItem={renderItem}
          data={tasks}
          keyExtractor={(item, index) => index.toString()}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 40,
    flex: 1,
    backgroundColor: 'white',
    padding: 10
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#6f6f6f',
  },
  text: {
    fontSize: 16,
    color: '#333333',
    fontWeight: '500'
  },
  subtext: {
    fontSize: 12,
    color: '#999999',
    marginTop: 4
  },
  scrollContainer: {
    flex: 1,
    width: '100%',
    marginTop: 20,
  },
  taskItem: {
    padding: 15,
    backgroundColor: '#f9f9f9',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    width: '100%',
  }
});