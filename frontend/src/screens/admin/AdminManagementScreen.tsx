
import React, { useCallback, useEffect, useState } from "react";

import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import apiClient from "../../api/apiClient";

// STAFF TYPE
interface StaffMember {
  user_id: number;
  full_name: string;
  email: string;
  phone_number: string | null;
  account_status: "active" | "inactive" | "suspended";
  role_name?: string;
  created_at?: string;
}

// API RESPONSE TYPE
interface StaffListResponse {
  success: boolean;
  message: string;
  data: StaffMember[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface CreateStaffResponse {
  success: boolean;
  message: string;
  data: StaffMember;
}

const AdminManagementScreen = () => {
  // FORM STATES
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // UI STATES
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [creating, setCreating] = useState(false);
  const [showForm, setShowForm] = useState(true);

  // STAFF LIST
  const [staffMembers, setStaffMembers] = useState<StaffMember[]>([]);
  const [search, setSearch] = useState("");

  // LOAD STAFF MEMBERS
  const fetchStaffMembers = useCallback(async () => {
    try {
      setLoading(true);

      const response = await apiClient.get<StaffListResponse>(
        "/users",
        {
          params: {
            role: "Staff",
            page: 1,
            limit: 100,
          },
        }
      );

      setStaffMembers(response.data.data || []);
    } catch (error: any) {
      console.log(
        "Fetch Staff Error:",
        error.response?.data || error.message
      );

      Alert.alert(
        "Error",
        error.response?.data?.message ||
          "Unable to load Staff members."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStaffMembers();
  }, [fetchStaffMembers]);

  // REFRESH STAFF LIST
  const handleRefresh = async () => {
    setRefreshing(true);

    try {
      const response = await apiClient.get<StaffListResponse>(
        "/users",
        {
          params: {
            role: "Staff",
            page: 1,
            limit: 100,
          },
        }
      );

      setStaffMembers(response.data.data || []);
    } catch (error: any) {
      Alert.alert(
        "Refresh Failed",
        error.response?.data?.message ||
          "Unable to refresh Staff members."
      );
    } finally {
      setRefreshing(false);
    }
  };

  // CLEAR FORM
  const clearForm = () => {
    setFullName("");
    setEmail("");
    setPhoneNumber("");
    setPassword("");
    setConfirmPassword("");
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  // VALIDATE FORM
  const validateForm = () => {
    if (
      !fullName.trim() ||
      !email.trim() ||
      !password ||
      !confirmPassword
    ) {
      Alert.alert(
        "Required Fields",
        "Please complete all required fields."
      );

      return false;
    }

    if (fullName.trim().length < 2) {
      Alert.alert(
        "Invalid Name",
        "Full name must contain at least 2 characters."
      );

      return false;
    }

    if (fullName.trim().length > 100) {
      Alert.alert(
        "Invalid Name",
        "Full name cannot exceed 100 characters."
      );

      return false;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email.trim())) {
      Alert.alert(
        "Invalid Email",
        "Please enter a valid email address."
      );

      return false;
    }

    if (password.length < 8 || password.length > 72) {
      Alert.alert(
        "Invalid Password",
        "Password must contain between 8 and 72 characters."
      );

      return false;
    }

    if (password !== confirmPassword) {
      Alert.alert(
        "Password Mismatch",
        "Password and confirm password do not match."
      );

      return false;
    }

    return true;
  };

  // CREATE STAFF ACCOUNT
  const handleCreateStaff = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setCreating(true);

      const payload = {
        full_name: fullName.trim(),
        email: email.trim().toLowerCase(),
        password,
        phone_number: phoneNumber.trim() || null,
      };

      const response = await apiClient.post<CreateStaffResponse>(
        "/users/staff",
        payload
      );

      if (response.data.success) {
        const createdStaff = response.data.data;

        setStaffMembers((previous) => [
          createdStaff,
          ...previous.filter(
            (staff) => staff.user_id !== createdStaff.user_id
          ),
        ]);

        clearForm();

        Alert.alert(
          "Success",
          "New Staff account created successfully!"
        );
      }
    } catch (error: any) {
      console.log(
        "Create Staff Error:",
        error.response?.data || error.message
      );

      const message =
        error.response?.data?.message ||
        "Failed to create Staff account. Please try again.";

      Alert.alert("Creation Failed", message);
    } finally {
      setCreating(false);
    }
  };

  // FILTER STAFF MEMBERS
  const filteredStaff = staffMembers.filter((staff) => {
    const query = search.toLowerCase().trim();

    return (
      staff.full_name?.toLowerCase().includes(query) ||
      staff.email?.toLowerCase().includes(query) ||
      String(staff.user_id).includes(query)
    );
  });

  // FORMAT DATE
  const formatDate = (date?: string) => {
    if (!date) return "Recently added";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Recently added";
    }

    return parsedDate.toLocaleDateString();
  };

  // STAFF CARD
  const renderStaffCard = ({ item }: { item: StaffMember }) => {
    const isActive = item.account_status === "active";

    return (
      <View style={styles.staffCard}>
        <View style={styles.staffTop}>
          <View style={styles.avatar}>
            <Ionicons
              name="person"
              size={25}
              color="#2563EB"
            />
          </View>

          <View style={styles.staffInfo}>
            <Text style={styles.staffName}>
              {item.full_name}
            </Text>

            <Text style={styles.staffEmail}>
              {item.email}
            </Text>
          </View>

          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor: isActive
                  ? "#DCFCE7"
                  : "#FEE2E2",
              },
            ]}
          >
            <Text
              style={[
                styles.statusText,
                {
                  color: isActive ? "#15803D" : "#DC2626",
                },
              ]}
            >
              {item.account_status}
            </Text>
          </View>
        </View>

        <View style={styles.staffDivider} />

        <View style={styles.staffBottom}>
          <View style={styles.staffMeta}>
            <Ionicons
              name="id-card-outline"
              size={15}
              color="#64748B"
            />

            <Text style={styles.metaText}>
              ID: {item.user_id}
            </Text>
          </View>

          <View style={styles.staffMeta}>
            <Ionicons
              name="call-outline"
              size={15}
              color="#64748B"
            />

            <Text style={styles.metaText}>
              {item.phone_number || "No phone number"}
            </Text>
          </View>
        </View>

        <View style={styles.staffMeta}>
          <Ionicons
            name="calendar-outline"
            size={15}
            color="#64748B"
          />

          <Text style={styles.metaText}>
            Created: {formatDate(item.created_at)}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
            />
          }
        >
          {/* HEADER */}
          <View style={styles.header}>
            <View style={styles.headerTop}>
              <View>
                <Text style={styles.headerSubtitle}>
                  ADMINISTRATION
                </Text>

                <Text style={styles.headerTitle}>
                  Staff Management
                </Text>
              </View>

              <View style={styles.headerIcon}>
                <Ionicons
                  name="people"
                  size={27}
                  color="#FFFFFF"
                />
              </View>
            </View>

            <Text style={styles.headerDescription}>
              Create and manage university Staff accounts.
            </Text>
          </View>

          <View style={styles.content}>
            {/* SUMMARY */}
            <View style={styles.summaryCard}>
              <View style={styles.summaryIcon}>
                <Ionicons
                  name="people-outline"
                  size={27}
                  color="#2563EB"
                />
              </View>

              <View style={styles.summaryInfo}>
                <Text style={styles.summaryLabel}>
                  Total Staff Members
                </Text>

                <Text style={styles.summaryNumber}>
                  {staffMembers.length}
                </Text>

                <Text style={styles.summaryDescription}>
                  Registered Staff accounts
                </Text>
              </View>
            </View>

            {/* CREATE STAFF SECTION */}
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>
                  Create Staff Account
                </Text>

                <Text style={styles.sectionDescription}>
                  Register a new university Staff member.
                </Text>
              </View>

              <Pressable
                style={styles.toggleButton}
                onPress={() => setShowForm(!showForm)}
              >
                <Ionicons
                  name={showForm ? "chevron-up" : "chevron-down"}
                  size={20}
                  color="#2563EB"
                />
              </Pressable>
            </View>

            {showForm && (
              <View style={styles.formCard}>
                {/* FULL NAME */}
                <Text style={styles.inputLabel}>
                  Full Name *
                </Text>

                <View style={styles.inputContainer}>
                  <Ionicons
                    name="person-outline"
                    size={19}
                    color="#64748B"
                  />

                  <TextInput
                    style={styles.input}
                    placeholder="Enter full name"
                    placeholderTextColor="#94A3B8"
                    value={fullName}
                    onChangeText={setFullName}
                    autoCapitalize="words"
                  />
                </View>

                {/* EMAIL */}
                <Text style={styles.inputLabel}>
                  Email Address *
                </Text>

                <View style={styles.inputContainer}>
                  <Ionicons
                    name="mail-outline"
                    size={19}
                    color="#64748B"
                  />

                  <TextInput
                    style={styles.input}
                    placeholder="staff@example.com"
                    placeholderTextColor="#94A3B8"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>

                {/* PHONE */}
                <Text style={styles.inputLabel}>
                  Phone Number (Optional)
                </Text>

                <View style={styles.inputContainer}>
                  <Ionicons
                    name="call-outline"
                    size={19}
                    color="#64748B"
                  />

                  <TextInput
                    style={styles.input}
                    placeholder="Enter phone number"
                    placeholderTextColor="#94A3B8"
                    value={phoneNumber}
                    onChangeText={setPhoneNumber}
                    keyboardType="phone-pad"
                  />
                </View>

                {/* PASSWORD */}
                <Text style={styles.inputLabel}>
                  Password *
                </Text>

                <View style={styles.inputContainer}>
                  <Ionicons
                    name="lock-closed-outline"
                    size={19}
                    color="#64748B"
                  />

                  <TextInput
                    style={styles.input}
                    placeholder="Minimum 8 characters"
                    placeholderTextColor="#94A3B8"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                  />

                  <Pressable
                    onPress={() =>
                      setShowPassword(!showPassword)
                    }
                  >
                    <Ionicons
                      name={
                        showPassword
                          ? "eye-off-outline"
                          : "eye-outline"
                      }
                      size={21}
                      color="#64748B"
                    />
                  </Pressable>
                </View>

                {/* CONFIRM PASSWORD */}
                <Text style={styles.inputLabel}>
                  Confirm Password *
                </Text>

                <View style={styles.inputContainer}>
                  <Ionicons
                    name="shield-checkmark-outline"
                    size={19}
                    color="#64748B"
                  />

                  <TextInput
                    style={styles.input}
                    placeholder="Confirm password"
                    placeholderTextColor="#94A3B8"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry={!showConfirmPassword}
                    autoCapitalize="none"
                  />

                  <Pressable
                    onPress={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                  >
                    <Ionicons
                      name={
                        showConfirmPassword
                          ? "eye-off-outline"
                          : "eye-outline"
                      }
                      size={21}
                      color="#64748B"
                    />
                  </Pressable>
                </View>

                {/* ROLE INFORMATION */}
                <View style={styles.roleInfo}>
                  <Ionicons
                    name="information-circle"
                    size={21}
                    color="#2563EB"
                  />

                  <View style={{ flex: 1 }}>
                    <Text style={styles.roleTitle}>
                      Account Role: Staff
                    </Text>

                    <Text style={styles.roleDescription}>
                      The Staff role is automatically assigned
                      when this account is created.
                    </Text>
                  </View>
                </View>

                {/* CREATE BUTTON */}
                <Pressable
                  style={[
                    styles.createButton,
                    creating && styles.disabledButton,
                  ]}
                  onPress={handleCreateStaff}
                  disabled={creating}
                >
                  {creating ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <>
                      <Ionicons
                        name="person-add-outline"
                        size={20}
                        color="#FFFFFF"
                      />

                      <Text style={styles.createButtonText}>
                        Create Staff Account
                      </Text>
                    </>
                  )}
                </Pressable>

                {/* CLEAR BUTTON */}
                <Pressable
                  style={styles.clearButton}
                  onPress={clearForm}
                  disabled={creating}
                >
                  <Text style={styles.clearButtonText}>
                    Clear Form
                  </Text>
                </Pressable>
              </View>
            )}

            {/* STAFF LIST HEADER */}
            <View style={styles.listHeader}>
              <View>
                <Text style={styles.sectionTitle}>
                  Registered Staff
                </Text>

                <Text style={styles.sectionDescription}>
                  View all registered university Staff members.
                </Text>
              </View>

              <Pressable
                style={styles.refreshButton}
                onPress={handleRefresh}
                disabled={refreshing}
              >
                <Ionicons
                  name="refresh-outline"
                  size={21}
                  color="#2563EB"
                />
              </Pressable>
            </View>

            {/* SEARCH */}
            <View style={styles.searchContainer}>
              <Ionicons
                name="search-outline"
                size={20}
                color="#64748B"
              />

              <TextInput
                style={styles.searchInput}
                placeholder="Search Staff by name or email..."
                placeholderTextColor="#94A3B8"
                value={search}
                onChangeText={setSearch}
              />

              {search.length > 0 && (
                <Pressable onPress={() => setSearch("")}>
                  <Ionicons
                    name="close-circle"
                    size={20}
                    color="#94A3B8"
                  />
                </Pressable>
              )}
            </View>

            {/* STAFF LIST */}
            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator
                  size="large"
                  color="#2563EB"
                />

                <Text style={styles.loadingText}>
                  Loading Staff members...
                </Text>
              </View>
            ) : filteredStaff.length > 0 ? (
              <FlatList
                data={filteredStaff}
                keyExtractor={(item) => String(item.user_id)}
                renderItem={renderStaffCard}
                scrollEnabled={false}
                contentContainerStyle={styles.staffList}
              />
            ) : (
              <View style={styles.emptyContainer}>
                <View style={styles.emptyIcon}>
                  <Ionicons
                    name="people-outline"
                    size={38}
                    color="#94A3B8"
                  />
                </View>

                <Text style={styles.emptyTitle}>
                  {search
                    ? "No Staff Found"
                    : "No Staff Members Yet"}
                </Text>

                <Text style={styles.emptyDescription}>
                  {search
                    ? "Try another name or email address."
                    : "Create your first Staff account using the form above."}
                </Text>
              </View>
            )}

            <View style={{ height: 30 }} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default AdminManagementScreen;

// STYLES
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F1F5F9",
  },

  header: {
    backgroundColor: "#1E40AF",
    paddingHorizontal: 22,
    paddingTop: 25,
    paddingBottom: 30,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },

  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  headerSubtitle: {
    color: "#BFDBFE",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
  },

  headerTitle: {
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "800",
    marginTop: 7,
  },

  headerIcon: {
    width: 52,
    height: 52,
    borderRadius: 17,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },

  headerDescription: {
    color: "#DBEAFE",
    fontSize: 13,
    marginTop: 14,
    lineHeight: 20,
  },

  content: {
    padding: 17,
  },

  summaryCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    marginTop: 2,
    marginBottom: 25,
    elevation: 2,
  },

  summaryIcon: {
    width: 55,
    height: 55,
    borderRadius: 16,
    backgroundColor: "#DBEAFE",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 15,
  },

  summaryInfo: {
    flex: 1,
  },

  summaryLabel: {
    fontSize: 13,
    color: "#64748B",
    fontWeight: "600",
  },

  summaryNumber: {
    fontSize: 27,
    fontWeight: "800",
    color: "#1E40AF",
    marginVertical: 2,
  },

  summaryDescription: {
    fontSize: 11,
    color: "#94A3B8",
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 13,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
  },

  sectionDescription: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 5,
    lineHeight: 18,
  },

  toggleButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#DBEAFE",
    alignItems: "center",
    justifyContent: "center",
  },

  formCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 17,
    marginBottom: 27,
    elevation: 2,
  },

  inputLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: "#334155",
    marginBottom: 8,
    marginTop: 14,
  },

  inputContainer: {
    minHeight: 51,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    paddingHorizontal: 13,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
  },

  input: {
    flex: 1,
    fontSize: 14,
    color: "#0F172A",
    paddingVertical: 12,
    marginLeft: 10,
  },

  roleInfo: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#EFF6FF",
    borderRadius: 12,
    padding: 13,
    marginTop: 19,
    gap: 10,
  },

  roleTitle: {
    fontSize: 13,
    color: "#1E40AF",
    fontWeight: "800",
  },

  roleDescription: {
    fontSize: 11,
    color: "#475569",
    lineHeight: 17,
    marginTop: 4,
  },

  createButton: {
    backgroundColor: "#2563EB",
    borderRadius: 12,
    minHeight: 51,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
    gap: 9,
  },

  createButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },

  disabledButton: {
    opacity: 0.65,
  },

  clearButton: {
    minHeight: 43,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 7,
  },

  clearButtonText: {
    fontSize: 13,
    color: "#64748B",
    fontWeight: "700",
  },

  listHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 15,
  },

  refreshButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#DBEAFE",
    alignItems: "center",
    justifyContent: "center",
  },

  searchContainer: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 13,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },

  searchInput: {
    flex: 1,
    fontSize: 13,
    color: "#0F172A",
    marginLeft: 9,
    paddingVertical: 11,
  },

  staffList: {
    gap: 12,
  },

  staffCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 15,
    elevation: 2,
  },

  staffTop: {
    flexDirection: "row",
    alignItems: "center",
  },

  avatar: {
    width: 47,
    height: 47,
    borderRadius: 15,
    backgroundColor: "#DBEAFE",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  staffInfo: {
    flex: 1,
  },

  staffName: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0F172A",
  },

  staffEmail: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 5,
  },

  statusBadge: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 20,
  },

  statusText: {
    fontSize: 10,
    fontWeight: "800",
    textTransform: "capitalize",
  },

  staffDivider: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginVertical: 13,
  },

  staffBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
    flexWrap: "wrap",
    gap: 8,
  },

  staffMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 5,
  },

  metaText: {
    fontSize: 11,
    color: "#64748B",
  },

  loadingContainer: {
    padding: 35,
    alignItems: "center",
  },

  loadingText: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 12,
  },

  emptyContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    alignItems: "center",
    padding: 28,
    marginTop: 5,
  },

  emptyIcon: {
    width: 75,
    height: 75,
    borderRadius: 25,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 13,
  },

  emptyTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#334155",
  },

  emptyDescription: {
    fontSize: 12,
    color: "#94A3B8",
    textAlign: "center",
    lineHeight: 19,
    marginTop: 7,
  },
});
