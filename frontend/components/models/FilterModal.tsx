import { getMasterData } from "@/libs/apis/api-public";
import {
  defaultMasterData,
  getErrorMessage,
  showErrorToast,
} from "@/libs/helper";
import { hideLoader, showLoader } from "@/redux/uiSlice";
import { AxiosError } from "axios";
import React, { useEffect, useState } from "react";
import {
  FlatList,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Modal from "react-native-modal";
import { useDispatch } from "react-redux";
import {
  DISCOUNT,
  DISPLAY_LIMIT,
  FILTERS,
  PRICE_RANGE_MAX,
} from "../../libs/constants";
import {
  MasterData,
  MasterDataOptionsType,
} from "../../libs/types/common-types";
import {
  FilterModalProps,
  ProductFilterType,
} from "../../libs/types/filter-types";
import MultiCheckBoxFilter from "../filters/MultiCheckBoxFilter";
import MultiColorFilter from "../filters/MultiColorFilter";
import RadioFilter from "../filters/RadioFilter";
import RangeSliderFilter from "../filters/RangeSliderFilter";
import styles from "../filters/styles";

const FilterModal: React.FC<FilterModalProps> = ({
  visible,
  onClose,
  onApply,
  filters,
}) => {
  const dispatch = useDispatch();
  const [selectedFilterTab, setSelectedFilterTab] = useState("Colors");
  const [appliedFilters, setAppliedFilters] = useState<ProductFilterType>({});
  const [masterData, setMasterData] =
    useState<MasterDataOptionsType>(defaultMasterData);

  useEffect(() => {
    if (filters) {
      setAppliedFilters(filters);
    }
  }, [filters]);

  useEffect(() => {
    const controller = new AbortController();
    const getMasterDataHandler = async () => {
      try {
        dispatch(showLoader());
        const response = await getMasterData(controller);
        const data: MasterData = response.data;
     
        setMasterData({
          colors: data.colors,
          materials: data.materials,
          styles: data.styles,
          sizes: data.sizes,
          highestMrp: data.highestMrp ? data.highestMrp : PRICE_RANGE_MAX,
        });
        dispatch(hideLoader());
      } catch (e: unknown) {
        showErrorToast(getErrorMessage(e as AxiosError));
        dispatch(hideLoader());
      }
    };

    getMasterDataHandler();

    return () => {
      controller.abort();
      dispatch(hideLoader());
    };
  }, [dispatch]);

  const resetFilters = () => {
    setAppliedFilters({});
    onApply({});
    onClose();
  };

  const handleApplyPress = () => {
    onApply(appliedFilters);
    onClose();
  };

  const renderFilterContent = () => {
    switch (selectedFilterTab) {
      case "Colors":
        return (
          <MultiColorFilter
            label="Colors"
            value={appliedFilters.colors || []}
            setValue={(val) =>
              setAppliedFilters((prev) => ({ ...prev, colors: val }))
            }
            options={masterData.colors.map((item) => ({
              label: item.label,
              value: item.value,
              colorCode: item.value,
            }))}
          />
        );
      case "Materials":
        return (
          <MultiCheckBoxFilter
            label="Materials"
            value={appliedFilters.materials || []}
            setValue={(val) =>
              setAppliedFilters((prev) => ({ ...prev, materials: val }))
            }
            options={masterData.materials.slice(0, DISPLAY_LIMIT)}
          />
        );
      case "Sizes":
        return (
          <MultiCheckBoxFilter
            label="Sizes"
            value={appliedFilters.sizes || []}
            setValue={(val) =>
              setAppliedFilters((prev) => ({ ...prev, sizes: val }))
            }
            options={masterData.sizes.slice(0, DISPLAY_LIMIT)}
          />
        );
      case "Styles":
        return (
          <MultiCheckBoxFilter
            label="Styles"
            value={appliedFilters.styles || []}
            setValue={(val) =>
              setAppliedFilters((prev) => ({ ...prev, styles: val }))
            }
            options={masterData.styles.slice(0, DISPLAY_LIMIT)}
          />
        );
      case "Discount":
        return (
          <RadioFilter
            label="Discount"
            value={appliedFilters.discount || ""}
            setValue={(val) =>
              setAppliedFilters((prev) => ({ ...prev, discount: val }))
            }
            options={DISCOUNT}
          />
        );
      case "Price Range":
        return (
          <RangeSliderFilter
            label="Price Range"
            value={
              appliedFilters.price_range || [
                0,
                masterData.highestMrp || PRICE_RANGE_MAX,
              ]
            }
            setValue={(val) =>
              setAppliedFilters((prev) => ({
                ...prev,
                price_range: [val[0], val[1]],
              }))
            }
            min={0}
            max={masterData.highestMrp || PRICE_RANGE_MAX}
          />
        );
      default:
        return null;
    }
  };

  return (
    <Modal
      isVisible={visible}
      style={styles.modalContainer}
      onBackdropPress={onClose}
      onBackButtonPress={onClose}
      animationIn="slideInUp"
      animationOut="slideOutDown"
      backdropTransitionOutTiming={0}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <View style={styles.header}>
            <Text style={styles.headerText}>Filters</Text>
            <TouchableOpacity onPress={resetFilters}>
              <Text style={{ color: "#FF3F6C", fontWeight: "600" }}>
                Clear All
              </Text>
            </TouchableOpacity>
          </View>

          <View style={{ flex: 1, flexDirection: "row" }}>
            <View
              style={{ width: 120, borderRightWidth: 1, borderColor: "#eee" }}
            >
              <FlatList
                data={FILTERS}
                keyExtractor={(item) => item}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    onPress={() => setSelectedFilterTab(item)}
                    style={{
                      paddingVertical: 12,
                      paddingHorizontal: 10,
                      backgroundColor:
                        selectedFilterTab === item ? "#f9f9f9" : "white",
                    }}
                  >
                    <Text
                      style={{
                        fontWeight: selectedFilterTab === item ? "600" : "400",
                        color: "#333",
                      }}
                    >
                      {item}
                    </Text>
                  </TouchableOpacity>
                )}
              />
            </View>

            <ScrollView
              style={{ flex: 1, paddingHorizontal: 12 }}
              showsVerticalScrollIndicator={false}
            >
              {renderFilterContent()}
            </ScrollView>
          </View>

          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              borderColor: "#eee",
              padding:30
            }}
          >
            <TouchableOpacity
              onPress={onClose}
              style={{
                flex: 1,
                padding: 14,
                alignItems: "center",
                borderWidth: 1,
                margin:5,
                borderColor: "#f7f7f7",
                borderRadius:5
              }}
            >
              <Text style={{ fontWeight: "500" }}>Close</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleApplyPress}
              style={{
                
                backgroundColor: "#FF3F6C",
                   flex: 1,
                padding: 14,
                alignItems: "center",
                borderWidth: 1,
                margin:5,
                borderColor: "#f7f7f7",
                borderRadius:5
              }}
            >
              <Text style={{ color: "white", fontWeight: "600" }}>Apply</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default FilterModal;
