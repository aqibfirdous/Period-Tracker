import React from 'react';
import { Modal } from 'react-native';
import AuthScreen from '../screens/AuthScreen';

interface AuthModalProps {
  visible: boolean;
  onClose: () => void;
}

export function AuthModal({ visible, onClose }: AuthModalProps) {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <AuthScreen onClose={onClose} />
    </Modal>
  );
}
