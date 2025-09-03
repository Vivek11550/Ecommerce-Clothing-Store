import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
   
} from "react-native";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { Edit2, CirclePlus } from "lucide-react-native"; 
import CustomDialog from "@/components/layout/Dialog"; 


import AddEmail from "@/components/user/userProfile/add-email"; 
import AddPassword from "./add-password"; // Your AddPassword component
import UpdatePassword from "./update-Password";
import EditProfile from "./edit-profile";
// import EditProfile from "./edit-profile"; // Your EditProfile component
// import UpdatePassword from "./update-password"; // Your UpdatePassword component

export default function ViewProfile() {
  const user = useSelector((state: RootState) => state.user);
  const [isEditing, setIsEditing] = useState(false);
  const [isClient, setIsClient] = useState(false); 
  const [editPassword, setEditPassword] = useState(false);
  const [addEmail, setAddEmail] = useState<boolean>(false);
  const [addPassword, setAddPassword] = useState<boolean>(false);



  useEffect(() => {
    // In React Native, this effect primarily ensures the component is mounted
    // and avoids potential issues if rendering before the JS bridge is fully ready,
    // though often not strictly necessary for simple components.
    setIsClient(true);
  }, []);

  if (!isClient) {
    // Optionally show a very basic loader or null while "client" is not ready
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="small" color="#E40046" />
      </View>
    );
  }

  // Fallback if user data is somehow not loaded yet (though Redux should handle this)
  if (!user) {
    return (
      <View style={styles.card}>
        <Text style={styles.noUserText}>User data not loaded.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {isEditing ? (
        <EditProfile user={user} onClose={() => setIsEditing(false)} />

      ) : (
        <View style={styles.profileDetailsSection}>
          <Text style={styles.sectionTitle}>Profile Details</Text>
          <View style={styles.detailsGroup}>
            {/* Full Name */}
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Full Name :</Text>
              <View style={styles.detailValueContainer}>
                {user?.first_name || user?.last_name ? (
                  <TouchableOpacity
                    onPress={() => setIsEditing(true)}
                    style={styles.editButton}
                  >
                    <Edit2 size={18} color="#333" />
                    <Text style={styles.editButtonText}>
                      {`${user.first_name ?? ""} ${
                        user.last_name ?? ""
                      }`.trim()}
                    </Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    onPress={() => setIsEditing(true)}
                    style={styles.addButton}
                  >
                    <Text style={styles.addText}>Add</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* Mobile Number */}
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Mobile Number :</Text>
              <Text style={styles.detailValue}>
                {user?.phone ? user.phone : "Not added"}
              </Text>
            </View>

            {/* Email */}
            <View style={styles.detailRowVertical}>
              <View>
                <Text style={styles.detailLabel}>Email:</Text>
                {!user?.email ? (
                  <Text style={styles.hintText}>
                    Add email for login without phone.
                  </Text>
                ) : null}
              </View>
              <View style={styles.detailValueContainer}>
                {user?.email ? (
                  <Text style={styles.detailValue}>{user.email}</Text>
                ) : (
                  <TouchableOpacity
                    onPress={() => setAddEmail(true)}
                    style={styles.addButtonIcon}
                  >
                    <CirclePlus size={20} color="#666" />
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* Password */}
            <View style={styles.detailRowVertical}>
              <View>
                <Text style={styles.detailLabel}>Password:</Text>
                {!user?.isPassword ? (
                  <Text style={styles.hintText}>
                    Set password for login without OTP.
                  </Text>
                ) : null}
              </View>
              <View style={styles.detailValueContainer}>
                {user?.isPassword ? (
                  <TouchableOpacity
                    onPress={() => setEditPassword(true)}
                    style={styles.editButton}
                  >
                    <Edit2 size={18} color="#333" />
                    <Text style={styles.editButtonText}>Edit</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    onPress={() => setAddPassword(true)}
                    style={styles.addButtonIcon}
                  >
                    <CirclePlus size={20} color="#666" />
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>
        </View>
      )}

      {/* Custom Dialogs */}
      <CustomDialog
        title="Verify Email ID"
        open={addEmail}
        onclose={(open: boolean) => setAddEmail(open)}
        
        disableOutsideClick 
      >
        <AddEmail onClose={() => setAddEmail(false)} />
      </CustomDialog>

      <CustomDialog
        title="Add Password"
        open={addPassword}
        onclose={(open: boolean) => setAddPassword(open)}
       
      >
        <AddPassword user={user._id} onClose={() => setAddPassword(false)} />
      </CustomDialog>

      <CustomDialog
        title="Update Password"
        open={editPassword}
        onclose={(open: boolean) => setEditPassword(open)}
      >
        <UpdatePassword
          user={user._id}
          onClose={() => setEditPassword(false)}
        />
      </CustomDialog>

     
    </View>

  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F5F5F5",
  },
  container: {
    
    maxWidth: 400, 
    alignSelf: "center", // To center the card on wider screens
    width: "90%", // Responsive width
    padding: 15, // p-4
    borderWidth: 1, // border
    borderColor: "#E0E0E0", // Light gray border
    borderRadius: 8, // rounded-md
    backgroundColor: "#FFFFFF", // bg-white
    shadowColor: "#000", // shadow-sm
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3, // For Android shadow
    marginTop: 20, // sm:mt-6 (adjust as needed for overall screen layout)
    marginBottom: 20, // Add some bottom margin
  },
  profileDetailsSection: {
    // space-y-4
    // Handled by individual margins/paddings below
  },
  sectionTitle: {
    fontSize: 20, // text-xl
    fontWeight: "600", // font-semibold
    fontFamily: "Poppins", // If you have a custom font, otherwise remove
    color: "#000", // text-black
    marginBottom: 15, // space-y-4, so add margin to title
  },
  detailsGroup: {
    borderTopWidth: 1, // border-t
    borderColor: "#E0E0E0", // border-gray-200
    paddingTop: 15, // pt-4
    // space-y-3 handled by marginBottom on detailRow
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15, // space-y-3
  },
  detailRowVertical: {
    flexDirection: "row",
    justifyContent: "space-between",
    // alignItems: "flex-start", // align-items-start for multi-line labels
    marginBottom: 15,
  },
  detailLabel: {
    fontSize: 14, // text-sm
    color: "#666", // text-gray-500
    fontWeight: "500", // font-medium
    flexShrink: 1, // Allow label to shrink if value is long
  },
  detailValueContainer: {
    flexDirection: "row", // For icon and text
    alignItems: "center",
    flexShrink: 1, // Allow value container to shrink
    marginLeft: 10, // Space between label and value
  },
  detailValue: {
    fontSize: 14, // text-sm
    color: "#000", // text-black
    fontWeight: "600", // font-semibold
    textAlign: "right", // Align text to the right
  },
  editButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5, // space-x-2
    paddingVertical: 5, // Equivalent to p-0 for web button
    paddingHorizontal: 5,
    // border-none shadow-none
  },
  editButtonText: {
    fontSize: 14, // text-sm
    fontWeight: "600", // font-semibold
    color: "#333", // text-black
  },
  addButton: {
    // variant="link" equivalent
    paddingVertical: 5,
    paddingHorizontal: 5,
  },
  addText: {
    fontSize: 14,
    color: "#E40046", // text-red-500
    textDecorationLine: "underline",
    fontWeight: "600",
  },
  addButtonIcon: {
    paddingVertical: 5,
    paddingHorizontal: 5,
    // border-none shadow-none text-gray-600 mt-1/mt-2
    // Color is set directly on the icon
  },
  hintText: {
    fontSize: 12, // text-gray-400 font-normal
    color: "#999",
    fontWeight: "400",
    marginTop: 2, // Small margin top
  },
  noUserText: {
    fontSize: 16,
    color: '#888',
    textAlign: 'center',
    padding: 10,
  }
  ,
  card:{
    
  }
});