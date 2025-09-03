import { getUser } from "@/libs/apis/api-public";
import { RootState } from "@/redux/store";
import { hideLoader, showLoader } from "@/redux/uiSlice";
import { removeUser, updateUser } from "@/redux/userSlice";
import { AxiosError } from "axios";
import React, { ReactNode, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { decryptData } from "../../libs/helper";

interface AuthProviderProps {
  children: ReactNode;
}

const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.user);

  useEffect(() => {
    const controller = new AbortController();

    const getUserDetails = async () => {
      try {
        dispatch(showLoader());
        const response = await getUser(controller);
        if (response && !response.error && response.data) {
          const encryptedUserData = response.data;
          const userData = decryptData(encryptedUserData);
          if (userData?._id) {
            dispatch(updateUser(userData));
          }
        }
      } catch (error: unknown) {
        console.log("AuthProvider error:", error);
        if ((error as AxiosError)?.response?.data) {
          dispatch(removeUser());
        }
      } finally {
        dispatch(hideLoader());
      }
    };

    if (!user || !user._id) {
      getUserDetails();
    }

    return () => {
      controller.abort();
      dispatch(hideLoader());
    };
  }, [dispatch, user]);

  return <>{children}</>;
};

export default AuthProvider;
