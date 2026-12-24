
import React, { useCallback, useEffect, useMemo, useState } from "react";

import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { adminEmergencyContactApi } from "../../api/adminApi";
import type { RoleStackParamList } from "../../types/navigation.types";

// ==========================================
// TYPES
// ==========================================

type NavigationProp =
  NativeStackNavigationProp<RoleStackParamList>;

interface EmergencyContact {
  contact_id: number;
  contact_name: string;
  phone_number: string;
  department: string | null;
  email: string | null;
  description: string | null;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

type StatusFilter = "all" | "active" | "inactive";

interface ContactForm {
  contact_name: string;
  phone_number: string;
  department: string;
  email: string;
  description: string;
  is_active: boolean;
}

const EMPTY_FORM: ContactForm = {
  contact_name: "",
  phone_number: "",
  department: "",
  email: "",
  description: "",
  is_active: true,
};

// ==========================================
// MAIN COMPONENT
// ==========================================

const AdminEmergencyContactsScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();

  // DATA
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);

  // LOADING
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);

  // SEARCH AND FILTER
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("all");

  // MODAL
  const [modalVisible, setModalVisible] = useState(false);
  const [editingContact, setEditingContact] =
    useState<EmergencyContact | null>(null);

  // FORM
  const [form, setForm] = useState<ContactForm>(EMPTY_FORM);

  // ==========================================
  // BACK BUTTON
  // ==========================================

  const handleGoBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  // ==========================================
  // LOAD CONTACTS
  // ==========================================

  const loadContacts = useCallback(async () => {
    try {
      const response = await adminEmergencyContactApi.getAll();

      const data = response.data?.data;

      setContacts(Array.isArray(data) ? data : []);
    } catch (error: any) {
      console.error(
        "Load emergency contacts error:",
        error?.response?.data || error?.message
      );

      Alert.alert(
        "Error",
        error?.response?.data?.message ||
          "Unable to load emergency contacts."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadContacts();
  }, [loadContacts]);

  // ==========================================
  // REFRESH
  // ==========================================

  const handleRefresh = () => {
    setRefreshing(true);
    loadContacts();
  };

  // ==========================================
  // STATISTICS
  // ==========================================

  const totalContacts = contacts.length;

  const activeContacts = contacts.filter(
    (item) => item.is_active
  ).length;

  const inactiveContacts = contacts.filter(
    (item) => !item.is_active
  ).length;

  // ==========================================
  // SEARCH AND FILTER CONTACTS
  // ==========================================

  const filteredContacts = useMemo(() => {
    return contacts.filter((item) => {
      const searchValue = search.toLowerCase().trim();

      const matchesSearch =
        item.contact_name?.toLowerCase().includes(searchValue) ||
        item.phone_number?.toLowerCase().includes(searchValue) ||
        item.department?.toLowerCase().includes(searchValue) ||
        item.email?.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && item.is_active) ||
        (statusFilter === "inactive" && !item.is_active);

      return matchesSearch && matchesStatus;
    });
  }, [contacts, search, statusFilter]);

  // ==========================================
  // OPEN ADD MODAL
  // ==========================================

  const handleAddContact = () => {
    setEditingContact(null);
    setForm(EMPTY_FORM);
    setModalVisible(true);
  };

  // ==========================================
  // OPEN EDIT MODAL
  // ==========================================

  const handleEditContact = (contact: EmergencyContact) => {
    setEditingContact(contact);

    setForm({
      contact_name: contact.contact_name || "",
      phone_number: contact.phone_number || "",
      department: contact.department || "",
      email: contact.email || "",
      description: contact.description || "",
      is_active: contact.is_active,
    });

    setModalVisible(true);
  };

  // ==========================================
  // UPDATE FORM
  // ==========================================

  const updateForm = <K extends keyof ContactForm>(
    key: K,
    value: ContactForm[K]
  ) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  // ==========================================
  // VALIDATION
  // ==========================================

  const validateForm = (): boolean => {
    if (!form.contact_name.trim()) {
      Alert.alert("Validation Error", "Contact name is required.");
      return false;
    }

    if (!form.phone_number.trim()) {
      Alert.alert("Validation Error", "Phone number is required.");
      return false;
    }

    if (
      form.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
    ) {
      Alert.alert("Validation Error", "Please enter a valid email address.");
      return false;
    }

    return true;
  };

  // ==========================================
  // SAVE CONTACT
  // ==========================================

  const handleSaveContact = async () => {
    if (!validateForm()) return;

    const contactData = {
      contact_name: form.contact_name.trim(),
      phone_number: form.phone_number.trim(),
      department: form.department.trim() || undefined,
      email: form.email.trim() || undefined,
      description: form.description.trim() || undefined,
      is_active: form.is_active,
    };

    try {
      setSaving(true);

      if (editingContact) {
        await adminEmergencyContactApi.update(
          editingContact.contact_id,
          contactData
        );

        Alert.alert(
          "Success",
          "Emergency contact updated successfully."
        );
      } else {
        await adminEmergencyContactApi.create(contactData);

        Alert.alert(
          "Success",
          "Emergency contact added successfully."
        );
      }

      setModalVisible(false);
      setEditingContact(null);
      setForm(EMPTY_FORM);

      await loadContacts();
    } catch (error: any) {
      console.error(
        "Save emergency contact error:",
        error?.response?.data || error?.message
      );

      Alert.alert(
        "Error",
        error?.response?.data?.message ||
          "Unable to save emergency contact."
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // DEACTIVATE CONTACT
  // ==========================================

  const handleDeactivate = (contact: EmergencyContact) => {
    Alert.alert(
      "Deactivate Contact",
      `Are you sure you want to deactivate ${contact.contact_name}?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Deactivate",
          style: "destructive",
          onPress: async () => {
            try {
              await adminEmergencyContactApi.deactivate(
                contact.contact_id
              );

              Alert.alert(
                "Success",
                "Emergency contact deactivated successfully."
              );

              await loadContacts();
            } catch (error: any) {
              Alert.alert(
                "Error",
                error?.response?.data?.message ||
                  "Unable to deactivate contact."
              );
            }
          },
        },
      ]
    );
  };

  // ==========================================
  // REACTIVATE CONTACT
  // ==========================================

  const handleReactivate = (contact: EmergencyContact) => {
    Alert.alert(
      "Reactivate Contact",
      `Do you want to reactivate ${contact.contact_name}?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Reactivate",
          onPress: async () => {
            try {
              await adminEmergencyContactApi.update(
                contact.contact_id,
                { is_active: true }
              );

              Alert.alert(
                "Success",
                "Emergency contact reactivated successfully."
              );

              await loadContacts();
            } catch (error: any) {
              Alert.alert(
                "Error",
                error?.response?.data?.message ||
                  "Unable to reactivate contact."
              );
            }
          },
        },
      ]
    );
  };

  // ==========================================
  // CONTACT CARD
  // ==========================================

  const renderContact = ({
    item,
  }: {
    item: EmergencyContact;
  }) => {
    return (
      <View style={styles.contactCard}>
        {/* CONTACT HEADER */}

        <View style={styles.contactHeader}>
          <View style={styles.contactHeaderLeft}>
            <View style={styles.phoneIconBox}>
              <Ionicons
                name="call"
                size={25}
                color="#2563EB"
              />
            </View>

            <View style={styles.contactNameContainer}>
              <Text style={styles.contactName}>
                {item.contact_name}
              </Text>

              <Text style={styles.department}>
                {item.department || "General"}
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.statusBadge,
              item.is_active
                ? styles.activeBadge
                : styles.inactiveBadge,
            ]}
          >
            <Text
              style={[
                styles.statusText,
                item.is_active
                  ? styles.activeText
                  : styles.inactiveText,
              ]}
            >
              {item.is_active ? "Active" : "Inactive"}
            </Text>
          </View>
        </View>

        {/* PHONE */}

        <View style={styles.detailRow}>
          <Ionicons
            name="call-outline"
            size={19}
            color="#64748B"
          />

          <Text style={styles.detailText}>
            {item.phone_number}
          </Text>
        </View>

        {/* EMAIL */}

        {item.email ? (
          <View style={styles.detailRow}>
            <Ionicons
              name="mail-outline"
              size={19}
              color="#64748B"
            />

            <Text style={styles.detailText}>
              {item.email}
            </Text>
          </View>
        ) : null}

        {/* DESCRIPTION */}

        {item.description ? (
          <View style={styles.detailRow}>
            <Ionicons
              name="information-circle-outline"
              size={19}
              color="#64748B"
            />

            <Text style={styles.detailText}>
              {item.description}
            </Text>
          </View>
        ) : null}

        <View style={styles.cardDivider} />

        {/* ACTION BUTTONS */}

        <View style={styles.actionRow}>
          <Pressable
            style={styles.editButton}
            onPress={() => handleEditContact(item)}
          >
            <Ionicons
              name="create-outline"
              size={19}
              color="#2563EB"
            />

            <Text style={styles.editButtonText}>
              Edit
            </Text>
          </Pressable>

          {item.is_active ? (
            <Pressable
              style={styles.deactivateButton}
              onPress={() => handleDeactivate(item)}
            >
              <Ionicons
                name="power-outline"
                size={19}
                color="#DC2626"
              />

              <Text style={styles.deactivateButtonText}>
                Deactivate
              </Text>
            </Pressable>
          ) : (
            <Pressable
              style={styles.reactivateButton}
              onPress={() => handleReactivate(item)}
            >
              <Ionicons
                name="checkmark-circle-outline"
                size={19}
                color="#15803D"
              />

              <Text style={styles.reactivateButtonText}>
                Reactivate
              </Text>
            </Pressable>
          )}
        </View>
      </View>
    );
  };

  // ==========================================
  // SCREEN HEADER
  // ==========================================

  const renderHeader = () => (
    <View>
      {/* HEADER WITH BACK BUTTON AND ADD BUTTON */}

      <View style={styles.header}>
        <View style={styles.headerLeft}>
          {/* BACK ARROW SYMBOL */}

          <Pressable
            onPress={handleGoBack}
            style={({ pressed }) => [
              styles.backButton,
              pressed && styles.backButtonPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Ionicons
              name="arrow-back"
              size={30}
              color="#2563EB"
            />
          </Pressable>

          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>
              Emergency Contacts
            </Text>

            <Text style={styles.headerSubtitle}>
              Manage important campus emergency contacts
            </Text>
          </View>
        </View>

        {/* ADD BUTTON */}

        <Pressable
          style={styles.addButton}
          onPress={handleAddContact}
        >
          <Ionicons
            name="add"
            size={25}
            color="#FFFFFF"
          />

          <Text style={styles.addButtonText}>
            Add
          </Text>
        </Pressable>
      </View>

      {/* STATISTICS */}

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <View style={styles.totalIcon}>
            <Ionicons
              name="people-outline"
              size={24}
              color="#2563EB"
            />
          </View>

          <Text style={styles.statNumber}>
            {totalContacts}
          </Text>

          <Text style={styles.statLabel}>
            Total
          </Text>
        </View>

        <View style={styles.statCard}>
          <View style={styles.activeIcon}>
            <Ionicons
              name="checkmark-circle-outline"
              size={25}
              color="#15803D"
            />
          </View>

          <Text style={styles.statNumber}>
            {activeContacts}
          </Text>

          <Text style={styles.statLabel}>
            Active
          </Text>
        </View>

        <View style={styles.statCard}>
          <View style={styles.inactiveIcon}>
            <Ionicons
              name="close-circle-outline"
              size={25}
              color="#DC2626"
            />
          </View>

          <Text style={styles.statNumber}>
            {inactiveContacts}
          </Text>

          <Text style={styles.statLabel}>
            Inactive
          </Text>
        </View>
      </View>

      {/* SEARCH */}

      <View style={styles.searchContainer}>
        <Ionicons
          name="search-outline"
          size={23}
          color="#64748B"
        />

        <TextInput
          style={styles.searchInput}
          placeholder="Search contacts..."
          placeholderTextColor="#94A3B8"
          value={search}
          onChangeText={setSearch}
        />

        {search.length > 0 && (
          <Pressable onPress={() => setSearch("")}>
            <Ionicons
              name="close-circle"
              size={21}
              color="#94A3B8"
            />
          </Pressable>
        )}
      </View>

      {/* FILTER BUTTONS */}

      <View style={styles.filterContainer}>
        {(["all", "active", "inactive"] as StatusFilter[]).map(
          (filter) => {
            const selected = statusFilter === filter;

            return (
              <Pressable
                key={filter}
                onPress={() => setStatusFilter(filter)}
                style={[
                  styles.filterButton,
                  selected && styles.selectedFilter,
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    selected && styles.selectedFilterText,
                  ]}
                >
                  {filter.charAt(0).toUpperCase() +
                    filter.slice(1)}
                </Text>
              </Pressable>
            );
          }
        )}
      </View>
    </View>
  );

  // ==========================================
  // MAIN RENDER
  // ==========================================

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator
          size="large"
          color="#2563EB"
        />

        <Text style={styles.loadingText}>
          Loading emergency contacts...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={filteredContacts}
        keyExtractor={(item) => String(item.contact_id)}
        renderItem={renderContact}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={["#2563EB"]}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons
              name="call-outline"
              size={55}
              color="#94A3B8"
            />

            <Text style={styles.emptyTitle}>
              No emergency contacts found
            </Text>

            <Text style={styles.emptyDescription}>
              {search
                ? "Try another search term."
                : "Add an emergency contact to get started."}
            </Text>
          </View>
        }
        ListFooterComponent={
          <View style={styles.footer}>
            <Ionicons
              name="school-outline"
              size={19}
              color="#64748B"
            />

            <Text style={styles.footerText}>
              Injibara University Campus Life & Services
            </Text>
          </View>
        }
      />

      {/* ======================================
          ADD / EDIT MODAL
      ====================================== */}

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <View style={styles.modalContainer}>
            {/* MODAL HEADER */}

            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>
                  {editingContact
                    ? "Edit Emergency Contact"
                    : "Add Emergency Contact"}
                </Text>

                <Text style={styles.modalSubtitle}>
                  Enter emergency contact information
                </Text>
              </View>

              <Pressable
                onPress={() => setModalVisible(false)}
                style={styles.closeButton}
              >
                <Ionicons
                  name="close"
                  size={25}
                  color="#64748B"
                />
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {/* CONTACT NAME */}

              <Text style={styles.inputLabel}>
                Contact Name *
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Enter contact name"
                placeholderTextColor="#94A3B8"
                value={form.contact_name}
                onChangeText={(value) =>
                  updateForm("contact_name", value)
                }
              />

              {/* PHONE NUMBER */}

              <Text style={styles.inputLabel}>
                Phone Number *
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Enter phone number"
                placeholderTextColor="#94A3B8"
                keyboardType="phone-pad"
                value={form.phone_number}
                onChangeText={(value) =>
                  updateForm("phone_number", value)
                }
              />

              {/* DEPARTMENT */}

              <Text style={styles.inputLabel}>
                Department
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Enter department"
                placeholderTextColor="#94A3B8"
                value={form.department}
                onChangeText={(value) =>
                  updateForm("department", value)
                }
              />

              {/* EMAIL */}

              <Text style={styles.inputLabel}>
                Email Address
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Enter email address"
                placeholderTextColor="#94A3B8"
                keyboardType="email-address"
                autoCapitalize="none"
                value={form.email}
                onChangeText={(value) =>
                  updateForm("email", value)
                }
              />

              {/* DESCRIPTION */}

              <Text style={styles.inputLabel}>
                Description
              </Text>

              <TextInput
                style={[styles.input, styles.descriptionInput]}
                placeholder="Enter contact description"
                placeholderTextColor="#94A3B8"
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                value={form.description}
                onChangeText={(value) =>
                  updateForm("description", value)
                }
              />

              {/* ACTIVE STATUS */}

              <View style={styles.switchContainer}>
                <View>
                  <Text style={styles.switchTitle}>
                    Active Contact
                  </Text>

                  <Text style={styles.switchDescription}>
                    Make this contact available to users
                  </Text>
                </View>

                <Switch
                  value={form.is_active}
                  onValueChange={(value) =>
                    updateForm("is_active", value)
                  }
                  trackColor={{
                    false: "#CBD5E1",
                    true: "#93C5FD",
                  }}
                  thumbColor={
                    form.is_active ? "#2563EB" : "#F1F5F9"
                  }
                />
              </View>

              {/* MODAL ACTIONS */}

              <View style={styles.modalActions}>
                <Pressable
                  style={styles.cancelButton}
                  onPress={() => setModalVisible(false)}
                  disabled={saving}
                >
                  <Text style={styles.cancelButtonText}>
                    Cancel
                  </Text>
                </Pressable>

                <Pressable
                  style={[
                    styles.saveButton,
                    saving && styles.disabledButton,
                  ]}
                  onPress={handleSaveContact}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <>
                      <Ionicons
                        name="checkmark"
                        size={19}
                        color="#FFFFFF"
                      />

                      <Text style={styles.saveButtonText}>
                        {editingContact ? "Update" : "Save"}
                      </Text>
                    </>
                  )}
                </Pressable>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
};

export default AdminEmergencyContactsScreen;

// ==========================================
// STYLES
// ==========================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },

  listContent: {
    padding: 14,
    paddingBottom: 30,
  },

  // HEADER

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 22,
    marginTop: 8,
  },

  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 10,
  },

  backButton: {
    width: 42,
    height: 45,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },

  backButtonPressed: {
    opacity: 0.5,
    transform: [{ scale: 0.92 }],
  },

  headerText: {
    flex: 1,
  },

  headerTitle: {
    fontSize: 25,
    fontWeight: "800",
    color: "#0F172A",
  },

  headerSubtitle: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 5,
  },

  addButton: {
    backgroundColor: "#2563EB",
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderRadius: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },

  addButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },

  // STATISTICS

  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 20,
  },

  statCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    minHeight: 145,
    justifyContent: "center",
    alignItems: "center",
    padding: 12,
  },

  totalIcon: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: "#DBEAFE",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },

  activeIcon: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: "#DCFCE7",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },

  inactiveIcon: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: "#FEE2E2",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },

  statNumber: {
    fontSize: 23,
    fontWeight: "800",
    color: "#0F172A",
  },

  statLabel: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 4,
  },

  // SEARCH

  searchContainer: {
    height: 57,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 15,
    paddingHorizontal: 15,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 17,
  },

  searchInput: {
    flex: 1,
    fontSize: 15,
    color: "#0F172A",
    marginLeft: 12,
    paddingVertical: 8,
  },

  // FILTERS

  filterContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 17,
  },

  filterButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: "#E2E8F0",
    borderRadius: 25,
  },

  selectedFilter: {
    backgroundColor: "#2563EB",
  },

  filterText: {
    color: "#475569",
    fontSize: 13,
    fontWeight: "700",
  },

  selectedFilterText: {
    color: "#FFFFFF",
  },

  // CONTACT CARD

  contactCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 17,
    marginBottom: 16,
  },

  contactHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 17,
  },

  contactHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },

  phoneIconBox: {
    width: 57,
    height: 57,
    borderRadius: 15,
    backgroundColor: "#DBEAFE",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 13,
  },

  contactNameContainer: {
    flex: 1,
  },

  contactName: {
    fontSize: 17,
    fontWeight: "800",
    color: "#0F172A",
  },

  department: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 5,
  },

  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginLeft: 8,
  },

  activeBadge: {
    backgroundColor: "#DCFCE7",
  },

  inactiveBadge: {
    backgroundColor: "#FEE2E2",
  },

  statusText: {
    fontSize: 12,
    fontWeight: "800",
  },

  activeText: {
    color: "#15803D",
  },

  inactiveText: {
    color: "#DC2626",
  },

  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 12,
  },

  detailText: {
    color: "#475569",
    fontSize: 14,
    flex: 1,
  },

  cardDivider: {
    height: 1,
    backgroundColor: "#E2E8F0",
    marginTop: 8,
    marginBottom: 14,
  },

  actionRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: 10,
  },

  editButton: {
    backgroundColor: "#EFF6FF",
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  editButtonText: {
    color: "#2563EB",
    fontSize: 13,
    fontWeight: "800",
  },

  deactivateButton: {
    backgroundColor: "#FEF2F2",
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  deactivateButtonText: {
    color: "#DC2626",
    fontSize: 13,
    fontWeight: "800",
  },

  reactivateButton: {
    backgroundColor: "#F0FDF4",
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  reactivateButtonText: {
    color: "#15803D",
    fontSize: 13,
    fontWeight: "800",
  },

  // EMPTY STATE

  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },

  emptyTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#334155",
    marginTop: 15,
  },

  emptyDescription: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 7,
    textAlign: "center",
  },

  // FOOTER

  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    marginTop: 20,
    marginBottom: 10,
  },

  footerText: {
    fontSize: 11,
    color: "#64748B",
    textAlign: "center",
  },

  // LOADING

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
  },

  loadingText: {
    color: "#64748B",
    marginTop: 12,
    fontSize: 14,
  },

  // MODAL

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.55)",
    justifyContent: "center",
    padding: 15,
  },

  modalContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    maxHeight: "90%",
  },

  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 22,
  },

  modalTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: "#0F172A",
  },

  modalSubtitle: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 5,
  },

  closeButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },

  inputLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: "#334155",
    marginBottom: 8,
    marginTop: 13,
  },

  input: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 11,
    paddingHorizontal: 13,
    paddingVertical: 12,
    fontSize: 14,
    color: "#0F172A",
    backgroundColor: "#FFFFFF",
  },

  descriptionInput: {
    height: 95,
  },

  switchContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 22,
    marginBottom: 20,
    padding: 13,
    borderRadius: 12,
    backgroundColor: "#F8FAFC",
  },

  switchTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F172A",
  },

  switchDescription: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 4,
  },

  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 10,
    marginBottom: 10,
  },

  cancelButton: {
    paddingHorizontal: 19,
    paddingVertical: 13,
    borderRadius: 11,
    backgroundColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
  },

  cancelButtonText: {
    color: "#475569",
    fontSize: 13,
    fontWeight: "800",
  },

  saveButton: {
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderRadius: 11,
    backgroundColor: "#2563EB",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 7,
    minWidth: 100,
  },

  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },

  disabledButton: {
    opacity: 0.6,
  },
});
