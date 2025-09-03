import { Dimensions, StyleSheet } from "react-native";
const { height, width } = Dimensions.get("window");

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginTop: 40,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
    backgroundColor: "#fff",
  },
  headerText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#000",
  },
  clearAllButton: {
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  clearAllText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#FF3F6C",
  },
  closeButtonText: {
    fontSize: 24,
    color: "#000",
  },
  mainContent: {
    flex: 1,
    flexDirection: "row",
  },
  leftPanel: {
    width: "40%",
    backgroundColor: "#f5f5f5",
    borderRightWidth: 1,
    borderRightColor: "#e0e0e0",
    paddingTop: 10,
  },
  rightPanel: {
    width: "60%",
    backgroundColor: "#fff",
    paddingTop: 10,
    paddingHorizontal: 16,
  },
  categoryItem: {
    paddingVertical: 15,
    paddingHorizontal: 16,
    backgroundColor: "#f5f5f5",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  categoryItemActive: {
    backgroundColor: "#fff",
    borderLeftWidth: 3,
    borderLeftColor: "#FF3F6C",
  },
  categoryText: {
    fontSize: 15,
    color: "#333",
  },
  categoryTextActive: {
    fontWeight: "bold",
    color: "#000",
  },
  categoryHeader: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#999",
    paddingHorizontal: 16,
    paddingTop: 15,
    paddingBottom: 5,
    backgroundColor: "#f5f5f5",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  scrollContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  section: {
    marginVertical: 16,
    paddingHorizontal: 0,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#000",
  },
  clearText: {
    color: "#FF3F6C",
    fontSize: 14,
    fontWeight: "bold",
  },
  optionsContainer: {
    flexDirection: "column",
    flexWrap: "nowrap",
  },
  optionItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    justifyContent: "space-between",
    paddingRight: 10,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 1,
    borderColor: "#888",
    borderRadius: 2,
    marginRight: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxSelected: {
    width: 14,
    height: 14,
    backgroundColor: "#FF3F6C",
    borderRadius: 1,
  },
  optionText: {
    fontSize: 15,
    color: "#333",
    flex: 1,
  },
  radioOptionItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    justifyContent: "space-between",
    paddingRight: 10,
  },
  radioIndicator: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#888",
    marginRight: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  radioIndicatorSelected: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#FF3F6C",
  },
  priceRangeContainer: {
    marginVertical: 16,
    alignItems: "center",
  },
  priceRangeTextContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
    width: "100%",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 30, // Increased padding
    paddingHorizontal: 30, // Increased padding
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
    backgroundColor: "#fff",
    elevation: 5,
  },
  footerButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 4,
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
    marginHorizontal: 5,
  },
  closeFooterButton: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  applyFooterButton: {
    backgroundColor: "#FF3F6C",
  },
  footerButtonText: {
    fontWeight: "bold",
    fontSize: 15,
    color: "#555",
  },
  // Added modal specific styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)", // Semi-transparent background
    justifyContent: "center", // Center the modal vertically
    alignItems: "center", // Center the modal horizontally
  },
  modalContainer: {
    width: "100%", // Modal width, adjust as needed
    height: height,
    backgroundColor: "#fff",
    borderRadius: 10,
    overflow: "hidden",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    margin: 0,
  },
});

export default styles;
