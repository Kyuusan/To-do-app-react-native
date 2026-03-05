// components/todo/AddTodoModal.tsx
import React, { useState } from "react";
import { View, StyleSheet, KeyboardAvoidingView, Platform } from "react-native";
import { Modal, Portal, Text, TextInput, Button, Divider } from "react-native-paper";
import { ShoppingBasket } from "lucide-react-native";
import { TodoInput } from "@/app/database/db"; 

type Props = {
  visible: boolean;
  onDismiss: () => void;
  onAdd: (todo: Required<TodoInput>) => void;
};

const AddTodoModal: React.FC<Props> = ({ visible, onDismiss, onAdd }) => {
  const [name, setName] = useState<string>("");
  const [quantity, setQuantity] = useState<string>("");
  const [note, setNote] = useState<string>("");
  const [nameError, setNameError] = useState<string>("");

  const handleAdd = (): void => {
    if (!name.trim()) {
      setNameError("Nama barang wajib diisi");
      return;
    }
    onAdd({ name: name.trim(), quantity: quantity.trim() || "1", note: note.trim() });
    handleDismiss();
  };

  const handleDismiss = (): void => {
    setName("");
    setQuantity("");
    setNote("");
    setNameError("");
    onDismiss();
  };

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={handleDismiss}
        contentContainerStyle={styles.container}
      >
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerIcon}>
              <ShoppingBasket size={18} color="#3B82F6" />
            </View>
            <Text style={styles.title}>Tambah Barang</Text>
          </View>

          <Divider style={styles.divider} />

          {/* Form */}
          <View style={styles.form}>
            <TextInput
              label="Nama Barang *"
              value={name}
              onChangeText={(v) => { setName(v); if (v.trim()) setNameError(""); }}
              mode="outlined"
              error={!!nameError}
              style={styles.input}
              outlineColor="#E4E4E7"
              activeOutlineColor="#3B82F6"
              textColor="#18181B"
              theme={{ colors: { background: "#FAFAFA" } }}
              placeholder="mis. Beras, Susu, Telur..."
            />
            {nameError ? <Text style={styles.errorText}>{nameError}</Text> : null}

            <TextInput
              label="Jumlah / Qty"
              value={quantity}
              onChangeText={setQuantity}
              mode="outlined"
              style={styles.input}
              outlineColor="#E4E4E7"
              activeOutlineColor="#3B82F6"
              textColor="#18181B"
              theme={{ colors: { background: "#FAFAFA" } }}
              placeholder="mis. 2 kg, 1 liter, 3 pcs"
            />

            <TextInput
              label="Catatan (opsional)"
              value={note}
              onChangeText={setNote}
              mode="outlined"
              multiline
              numberOfLines={2}
              style={styles.input}
              outlineColor="#E4E4E7"
              activeOutlineColor="#3B82F6"
              textColor="#18181B"
              theme={{ colors: { background: "#FAFAFA" } }}
              placeholder="mis. Pilih yang rendah lemak"
            />
          </View>

          {/* Actions */}
          <View style={styles.actions}>
            <Button
              mode="outlined"
              onPress={handleDismiss}
              style={styles.btnCancel}
              textColor="#71717A"
              theme={{ colors: { outline: "#E4E4E7" } }}
            >
              Batal
            </Button>
            <Button
              mode="contained"
              onPress={handleAdd}
              buttonColor="#3B82F6"
              textColor="#FFFFFF"
              style={styles.btnPrimary}
            >
              Tambah
            </Button>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </Portal>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 20,
    borderRadius: 14,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
  },
  headerIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 17,
    fontWeight: "600",
    color: "#18181B",
  },
  divider: { backgroundColor: "#F4F4F5", height: 1 },
  form: { paddingHorizontal: 20, paddingTop: 16, gap: 4 },
  input: { marginBottom: 8, fontSize: 14 },
  errorText: {
    color: "#EF4444",
    fontSize: 12,
    marginTop: -6,
    marginBottom: 8,
    marginLeft: 4,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 20,
    paddingVertical: 16,
    justifyContent: "flex-end",
  },
  btnCancel: { borderRadius: 8, borderColor: "#E4E4E7" },
  btnPrimary: { borderRadius: 8 },
});

export default AddTodoModal;