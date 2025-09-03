import { zodResolver } from "@hookform/resolvers/zod";
import { AxiosError } from "axios";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";

import CustomDialog from "@/components/layout/Dialog";
import ComboboxField from "@/components/ui/forms/ComboboxField";
import TextField from "@/components/ui/forms/TextField";

import { addAddress, getCities, getStates } from "@/libs/apis/api-user";
import { getErrorMessage, showErrorToast } from "@/libs/helper";
import { addressSchema } from "@/libs/schemas/user";
import {
  AddAddressDialogProps,
  AddressFormData,
} from "@/libs/types/user-types";
import { setBillingAddress, updateCartSlice } from "@/redux/cartSlice";
import { RootState } from "@/redux/store";
import { hideLoader, showLoader } from "@/redux/uiSlice";
import { updateUser } from "@/redux/userSlice";

interface State {
  name: string;
  iso2: string;
}

interface City {
  name: string;
}

export default function AddAddressDialog({
  open,
  setOpen,
  type,
  onSave,
}: AddAddressDialogProps) {
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.user);
  const _id = user?._id;

  const [states, setStates] = useState<State[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const COUNTRY_CODE = "IN";

  const form = useForm<AddressFormData>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      _id: _id,
      fullName: "",
      phone: "",
      address1: "",
      address2: "",
      city: "",
      state: "",
      zip: "",
      isPrimary: false,
    },
  });

  const watchedState = form.watch("state");

  const handleReset = () => {
    form.reset();
    setOpen(false);
  };

  useEffect(() => {
    const fetchStates = async () => {
      try {
        const statesData = await getStates(COUNTRY_CODE);
        setStates(statesData);
      } catch (error) {
        showErrorToast(getErrorMessage(error as AxiosError));
      }
    };

    fetchStates();
  }, []);

  useEffect(() => {
    if (!watchedState) {
      setCities([]);
      return;
    }

    const fetchCities = async () => {
      try {
        const selectedState = states.find((s) => s.name === watchedState);
        if (!selectedState) {
          setCities([]);
          return;
        }

        const cityData = await getCities(COUNTRY_CODE, selectedState.iso2);
        setCities(cityData.map((city: City) => city.name));
      } catch (error) {
        showErrorToast(getErrorMessage(error as AxiosError));
        setCities([]);
      }
    };

    fetchCities();
  }, [watchedState, COUNTRY_CODE, states]);

  const onSubmit = async (data: AddressFormData) => {
    try {
      dispatch(showLoader());

      const payload = { ...data, _id: user?._id };
      const response = await addAddress(payload);
      const newAddress = response.data.data.addresses.slice(-1)[0];

      dispatch(
        updateUser({
          ...user,
          addresses: response.data.data.addresses,
        })
      );

      if (type === "both") {
        dispatch(
          updateCartSlice({
            shippingAddress: newAddress,
            billingAddress: newAddress,
          })
        );
      } else if (type === "billing") {
        dispatch(setBillingAddress(newAddress));
      }

      if (onSave) onSave(data);

      form.reset();
      setOpen(false);
    } catch (error) {
      showErrorToast(getErrorMessage(error as AxiosError));
    } finally {
      dispatch(hideLoader());
    }
  };

  const dialogTitle =
    type === "both"
      ? "Add Shipping and Billing Address"
      : "Add Billing Address";

  return (
    <CustomDialog
      title={dialogTitle}
      open={open}
      onclose={(val: boolean) => {
        setOpen(val);
        if (!val) form.reset();
      }}
      disableOutsideClick={true}
    >
      <View style={styles.formContainer}>
        <View style={styles.gridRow}>
          <TextField
            name="fullName"
            label="Full Name"
            placeholder="Enter name*"
            formControl={form.control}
            inputType="text"
          />
          <TextField
            name="phone"
            label="Phone"
            placeholder="Enter phone*"
            formControl={form.control}
            inputType="number"
          />
        </View>
        <TextField
          name="address1"
          label="Address Line 1"
          placeholder="Enter address*"
          formControl={form.control}
          inputType="text"
        />
        <TextField
          name="address2"
          label="Address Line 2"
          placeholder="Landmark, Suite, etc. (optional)"
          formControl={form.control}
          inputType="text"
        />
        <View style={styles.gridRow}>
          <ComboboxField
            name="state"
            label="State"
            placeholder="Select a state*"
            options={states.map((s) => ({ label: s.name, value: s.name }))}
            formControl={form.control}
            form={form}
            modal={true}
          />

          <ComboboxField
            name="city"
            label="City"
            placeholder="Select a city*"
            options={cities.map((c) => ({ label: c, value: c }))}
            formControl={form.control}
            form={form}
            modal={true}
          />
        </View>
        <View style={styles.zipAndCheckboxRow}>
          {" "}
          <View style={styles.zipCodeContainer}>
            <TextField
              name="zip"
              label="ZIP Code"
              placeholder="Enter ZIP code*"
              formControl={form.control}
              inputType="number"
            />
          </View>
          <View style={styles.checkboxContainer}>
            <Controller
              name="isPrimary"
              control={form.control}
              render={({ field }) => (
                <TouchableOpacity
                  style={styles.checkboxWrapper}
                  onPress={() => field.onChange(!field.value)}
                >
                  <View
                    style={[
                      styles.checkbox,
                      field.value
                        ? styles.checkboxChecked
                        : styles.checkboxUnchecked,
                    ]}
                  >
                    {field.value && (
                      <Text style={styles.checkboxCheckmark}>✓</Text>
                    )}
                  </View>
                  <Text style={styles.checkboxLabel}>Set as Primary</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
        <View style={styles.buttonGroup}>
          <TouchableOpacity
            onPress={handleReset}
            style={[styles.button, styles.cancelButton]}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={form.handleSubmit(onSubmit)}
            style={[styles.button, styles.saveButton]}
          >
            <Text style={styles.saveButtonText}>Save</Text>
          </TouchableOpacity>
        </View>
      </View>
    </CustomDialog>
  );
}

const styles = StyleSheet.create({
  formContainer: {
    marginTop: 15,
  },
  gridRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 15,
    marginBottom: 15,
  },
  zipAndCheckboxRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 15,
    marginTop: 20,
    marginBottom: 15,
    alignItems: "center",
  },
  zipCodeContainer: {
    flex: 1,
  },
  checkboxContainer: {
    flex: 1,
    justifyContent: "center",
    paddingTop: Platform.OS === "android" ? 25 : 20,
  },
  checkboxWrapper: {
    flexDirection: "row",
    alignItems: "center",
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: "#CCC",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
  checkboxChecked: {
    backgroundColor: "#E40046",
    borderColor: "#E40046",
  },
  checkboxUnchecked: {
    backgroundColor: "#FFF",
    borderColor: "#CCC",
  },
  checkboxCheckmark: {
    color: "#FFF",
    fontSize: 14,
    fontWeight: "bold",
  },
  checkboxLabel: {
    fontSize: 14,
    color: "#333",
  },
  buttonGroup: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    paddingTop: 10,
    marginTop: 10,
  },
  button: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButton: {
    backgroundColor: "#F0F0F0",
    borderWidth: 1,
    borderColor: "#CCC",
  },
  cancelButtonText: {
    color: "#333",
    fontSize: 16,
    fontWeight: "600",
  },
  saveButton: {
    backgroundColor: "#E40046",
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});
