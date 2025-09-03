import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface ConfirmButtonProps {
  handleConfirm: (status: boolean) => void;
}

const ConfirmButton: React.FC<ConfirmButtonProps> = ({ handleConfirm }) => {
  return (
    <View style={styles.buttonContainer}>
      <TouchableOpacity
        style={[styles.button, styles.cancelButton]}
        onPress={() => handleConfirm(false)}
      >
        <Text style={styles.cancelButtonText}>Cancel</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.button, styles.confirmButton]}
        onPress={() => handleConfirm(true)}
      >
        <Text style={styles.confirmButtonText}>Confirm</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginTop: 20,
  },
  button: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    flex: 1, 
    marginHorizontal: 5,
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
    borderWidth: 1,
    borderColor: '#ccc',
  },
  cancelButtonText: {
    color: '#333',
    fontWeight: 'bold',
  },
  confirmButton: {
    backgroundColor: '#E40046', 
  },
  confirmButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});

export default ConfirmButton;