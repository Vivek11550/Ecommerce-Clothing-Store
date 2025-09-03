import React from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';

interface CustomDialogProps {
  title: string;
  open: boolean;
  onclose: (open: boolean) => void;
  children: React.ReactNode;
  className?: string;
}

const CustomDialog: React.FC<CustomDialogProps> = ({ title, open, onclose, children }) => {
  return (
    <Modal
      animationType="fade" 
      transparent={true}
      visible={open}
      onRequestClose={() => onclose(false)} 
    >
      <View style={styles.overlay}>
        <View style={styles.dialogContainer}>
          <Text style={styles.dialogTitle}>{title}</Text>
          <View style={styles.dialogContent}>
            {children}
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)', 
  },
  dialogContainer: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    width: '90%', 
    maxWidth: 500, 
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5, 
  },
  dialogTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
    color: '#333',
  },
  dialogContent: {
    width: '100%',
  },
});

export default CustomDialog;