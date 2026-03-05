// components/todo/TodoItem.tsx
import React from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import { Text, Checkbox } from "react-native-paper";
import { Pencil, Trash2 } from "lucide-react-native";
import { Todo } from "@/app/database/db"; 

type Props = {
  item: Todo;
  onToggle: (id: number, isCompleted: boolean) => void;
  onEdit: (item: Todo) => void;
  onDelete: (id: number) => void;
};

const TodoItem: React.FC<Props> = ({ item, onToggle, onEdit, onDelete }) => {
  const isCompleted = item.is_completed === 1;

  return (
    <View style={[styles.card, isCompleted && styles.cardCompleted]}>
      {/* Checkbox */}
      <Checkbox
        status={isCompleted ? "checked" : "unchecked"}
        onPress={() => onToggle(item.id, !isCompleted)}
        color="#3B82F6"
        uncheckedColor="#A1A1AA"
      />

      {/* Content */}
      <View style={styles.content}>
        <View style={styles.nameRow}>
          <Text style={[styles.name, isCompleted && styles.nameCompleted]}>
            {item.name}
          </Text>
          <View style={styles.qtyBadge}>
            <Text style={styles.qtyText}>{item.quantity}</Text>
          </View>
        </View>
        {item.note ? (
          <Text style={[styles.note, isCompleted && styles.noteCompleted]}>
            {item.note}
          </Text>
        ) : null}
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        {!isCompleted && (
          <TouchableOpacity
            onPress={() => onEdit(item)}
            style={styles.iconBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Pencil size={16} color="#71717A" />
          </TouchableOpacity>
        )}
        <TouchableOpacity
          onPress={() => onDelete(item.id)}
          style={styles.iconBtn}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Trash2 size={16} color="#EF4444" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E4E4E7",
    paddingVertical: 10,
    paddingRight: 12,
    paddingLeft: 4,
    marginBottom: 8,
  },
  cardCompleted: {
    backgroundColor: "#F4F4F5",
    opacity: 0.65,
  },
  content: {
    flex: 1,
    marginLeft: 4,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  name: {
    fontSize: 15,
    fontWeight: "500",
    color: "#18181B",
    flexShrink: 1,
  },
  nameCompleted: {
    textDecorationLine: "line-through",
    color: "#A1A1AA",
  },
  qtyBadge: {
    backgroundColor: "#F4F4F5",
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: "#E4E4E7",
  },
  qtyText: {
    fontSize: 12,
    color: "#71717A",
    fontWeight: "500",
  },
  note: {
    fontSize: 12,
    color: "#71717A",
    marginTop: 2,
  },
  noteCompleted: {
    color: "#A1A1AA",
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginLeft: 8,
  },
  iconBtn: {
    padding: 4,
  },
});

export default TodoItem;