import BottomBanners from "@/components/home/bottom-banners";
import MiddleBanners from "@/components/home/middle-banner";
import GlobalSearch from "@/components/tabs/home/global-search";
import { getPublicHomeData } from "@/libs/apis/api-public";
import { getErrorMessage, showErrorToast } from "@/libs/helper";
import { HomeBannerSectionType } from "@/libs/types/common-types";
import { hideLoader, showLoader } from "@/redux/uiSlice";
import { AxiosError } from "axios";
import React, { useEffect, useState } from "react";
import { ScrollView, View } from "react-native";
import { useDispatch } from "react-redux";
import L1categoriesSlider from "../../components/home/category-l1-slider";
import Gallery from "../../components/home/gallery";
import Limitededition from "../../components/home/limited-edition";
import Topbanners from "../../components/home/top-banners";
import Trendyproducts from "../../components/home/trendy-products";

export default function Home() {
  const dispatch = useDispatch();
  const [homeData, setHomeData] = useState<HomeBannerSectionType | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const fetchData = async () => {
      try {
        dispatch(showLoader());
        const response = await getPublicHomeData(controller);
        const data = await response.json();
        setHomeData(data?.data);
      } catch (err: unknown) {
        showErrorToast(getErrorMessage(err as AxiosError));
      } finally {
        dispatch(hideLoader());
      }
    };

    fetchData();
  }, []);

  return (
    <ScrollView
      nestedScrollEnabled
      contentContainerStyle={{ flexGrow: 1 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={{ backgroundColor: "#FFFFFF" }}>
        <View style={{ padding: 2 }}>
          <GlobalSearch />
        </View>

        <View style={{ backgroundColor: "#FFFFFF" }}>
          <L1categoriesSlider />
          {homeData?.top ? <Topbanners data={homeData.top} /> : null}

          <View style={{ flex: 1 }}>
            <Trendyproducts />
          </View>
        </View>
        <View style={{}}>
          {homeData?.middle ? <MiddleBanners data={homeData.middle} /> : null}
          {homeData?.bottom ? <BottomBanners data={homeData.bottom} /> : null}
          <Limitededition />
          <Gallery />
        </View>
      </View>
    </ScrollView>
  );
}
