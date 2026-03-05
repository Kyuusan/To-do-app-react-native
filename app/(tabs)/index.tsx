// app/(tabs)/index.tsx
import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  StyleSheet,
  Alert,
  RefreshControl,
  FlatList,
} from "react-native";
import {
  Text,
  FAB,
  ActivityIndicator,
  Button,
  PaperProvider,
  MD3LightTheme,
} from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSQLiteContext } from "expo-sqlite";
import { ShoppingCart, CheckCircle2, Circle, Trash2 } from "lucide-react-native";

import {
  Todo,
  TodoInput,
  TodoUpdate,
  getAllTodos,
  insertTodo,
  updateTodoStatus,
  updateTodo,
  deleteTodo,
  deleteCompletedTodos,
} from "@/app/database/db";
import TodoItem from "@/components/todoItem";
import AddTodoModal from "@/components/addTodoModal";
import EditTodoModal from "@/components/editTodoModal";

const theme = {
  ...MD3LightTheme,
  roundness: 10,
  colors: {
    ...MD3LightTheme.colors,
    primary: "#3B82F6",
    secondary: "#71717A",
    background: "#FAFAFA",
    surface: "#FFFFFF",
    outline: "#E4E4E7",
    error: "#EF4444",
  },
};

export default function ShoppingTodoScreen(): React.JSX.Element {
  const db = useSQLiteContext();

  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [addVisible, setAddVisible] = useState<boolean>(false);
  const [editVisible, setEditVisible] = useState<boolean>(false);
  const [selectedTodo, setSelectedTodo] = useState<Todo | null>(null);

  const fetchTodos = useCallback(async (): Promise<void> => {
    try {
      const data = await getAllTodos(db);
      setTodos(data);
    } catch (e) {
      console.error("Fetch error:", e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [db]);

  useEffect(() => {
    fetchTodos();
  }, [fetchTodos]);

  const handleAdd = async (input: Required<TodoInput>): Promise<void> => {
    try {
      await insertTodo(db, input);
      fetchTodos();
    } catch {
      Alert.alert("Error", "Gagal menambahkan barang");
    }
  };

  const handleToggle = async (id: number, isCompleted: boolean): Promise<void> => {
    try {
      await updateTodoStatus(db, id, isCompleted);
      fetchTodos();
    } catch {
      Alert.alert("Error", "Gagal mengubah status");
    }
  };

  const handleEdit = (todo: Todo): void => {
    setSelectedTodo(todo);
    setEditVisible(true);
  };

  const handleSaveEdit = async (data: TodoUpdate): Promise<void> => {
    try {
      await updateTodo(db, data);
      fetchTodos();
    } catch {
      Alert.alert("Error", "Gagal menyimpan perubahan");
    }
  };

  const handleDelete = (id: number): void => {
    Alert.alert("Hapus Barang", "Yakin ingin menghapus barang ini?", [
      { text: "Batal", style: "cancel" },
      {
        text: "Hapus",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteTodo(db, id);
            fetchTodos();
          } catch {
            Alert.alert("Error", "Gagal menghapus barang");
          }
        },
      },
    ]);
  };

  const handleClearCompleted = (): void => {
    const count = todos.filter((t) => t.is_completed === 1).length;
    if (count === 0) return;
    Alert.alert("Bersihkan Selesai", `Hapus ${count} barang yang sudah dicentang?`, [
      { text: "Batal", style: "cancel" },
      {
        text: "Hapus",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteCompletedTodos(db);
            fetchTodos();
          } catch {
            Alert.alert("Error", "Gagal membersihkan");
          }
        },
      },
    ]);
  };

  const pending = todos.filter((t) => t.is_completed === 0);
  const completed = todos.filter((t) => t.is_completed === 1);

  const renderSectionHeader = (
    title: string,
    count: number,
    icon: React.ReactNode
  ) => (
    <View style={styles.sectionHeader}>
      {icon}
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.countBadge}>
        <Text style={styles.countText}>{count}</Text>
      </View>
    </View>
  );

  if (loading) {
    return (
      <PaperProvider theme={theme}>
        <SafeAreaView style={styles.safeArea} edges={["top"]}>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#3B82F6" />
          </View>
        </SafeAreaView>
      </PaperProvider>
    );
  }

  return (
    <PaperProvider theme={theme}>
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <View style={styles.container}>
          <FlatList
            data={[]}
            keyExtractor={() => "main"}
            renderItem={() => null}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => { setRefreshing(true); fetchTodos(); }}
                tintColor="#3B82F6"
              />
            }
            ListHeaderComponent={
              <View style={styles.listContent}>
                {/* Header */}
                <View style={styles.pageHeader}>
                  <View style={styles.logoBox}>
                    <ShoppingCart size={18} color="#3B82F6" />
                  </View>
                  <View>
                    <Text style={styles.pageTitle}>Daftar Belanja</Text>
                    <Text style={styles.pageSubtitle}>
                      {todos.length === 0
                        ? "Belum ada barang"
                        : `${pending.length} belum · ${completed.length} selesai`}
                    </Text>
                  </View>
                </View>

                <View style={styles.divider} />

                {/* Empty State */}
                {todos.length === 0 ? (
                  <View style={styles.emptyContainer}>
                    <ShoppingCart size={48} color="#D4D4D8" strokeWidth={1.5} />
                    <Text style={styles.emptyTitle}>Daftar belanja kosong</Text>
                    <Text style={styles.emptySubtitle}>
                      Tap tombol + untuk menambahkan barang
                    </Text>
                  </View>
                ) : (
                  <>
                    {/* Pending */}
                    {pending.length > 0 && (
                      <View style={styles.section}>
                        {renderSectionHeader(
                          "Perlu Dibeli",
                          pending.length,
                          <Circle size={15} color="#71717A" />
                        )}
                        {pending.map((item) => (
                          <TodoItem
                            key={item.id}
                            item={item}
                            onToggle={handleToggle}
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                          />
                        ))}
                      </View>
                    )}

                    {/* Completed */}
                    {completed.length > 0 && (
                      <View style={styles.section}>
                        <View style={styles.completedHeader}>
                          {renderSectionHeader(
                            "Sudah Dibeli",
                            completed.length,
                            <CheckCircle2 size={15} color="#22C55E" />
                          )}
                          <Button
                            mode="text"
                            onPress={handleClearCompleted}
                            textColor="#EF4444"
                            compact
                            icon={() => <Trash2 size={13} color="#EF4444" />}
                          >
                            Hapus
                          </Button>
                        </View>
                        {completed.map((item) => (
                          <TodoItem
                            key={item.id}
                            item={item}
                            onToggle={handleToggle}
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                          />
                        ))}
                      </View>
                    )}
                  </>
                )}
              </View>
            }
          />

          {/* FAB */}
          <FAB
            icon="plus"
            style={styles.fab}
            color="#FFFFFF"
            onPress={() => setAddVisible(true)}
          />

          {/* Modals */}
          <AddTodoModal
            visible={addVisible}
            onDismiss={() => setAddVisible(false)}
            onAdd={handleAdd}
          />
          <EditTodoModal
            visible={editVisible}
            onDismiss={() => setEditVisible(false)}
            onSave={handleSaveEdit}
            todo={selectedTodo}
          />
        </View>
      </SafeAreaView>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  container: { flex: 1, backgroundColor: "#FAFAFA" },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FAFAFA",
  },
  listContent: { padding: 16, paddingBottom: 100 },
  pageHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 16,
  },
  logoBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#DBEAFE",
  },
  pageTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#18181B",
    letterSpacing: -0.3,
  },
  pageSubtitle: { fontSize: 12, color: "#A1A1AA", marginTop: 1 },
  divider: { height: 1, backgroundColor: "#F4F4F5", marginBottom: 16 },
  section: { marginBottom: 16 },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 10,
  },
  completedHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#71717A",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  countBadge: {
    backgroundColor: "#F4F4F5",
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 1,
    borderWidth: 1,
    borderColor: "#E4E4E7",
  },
  countText: { fontSize: 11, color: "#71717A", fontWeight: "600" },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 80,
    gap: 8,
  },
  emptyTitle: { fontSize: 17, fontWeight: "600", color: "#A1A1AA", marginTop: 8 },
  emptySubtitle: { fontSize: 13, color: "#D4D4D8" },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 24,
    backgroundColor: "#3B82F6",
    borderRadius: 16,
  },
});