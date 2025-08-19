import {createContext, useEffect, useState} from "react";
import axios from "axios";
import {toast} from "react-toastify";

axios.defaults.withCredentials = true;

export const AppContext = createContext();

export const AppContextProvider = (props) => {
	axios.defaults.withCredentials = true;

	const backendUrl = import.meta.env.VITE_BACKEND_URL;

	const [isLoggedin, setIsLoggedin] = useState(false);
	const [userData, setUserData] = useState(null);

	const getAuthState = async () => {
		try {
			const token = localStorage.getItem("token"); // get from storage
			if (!token) return;

			const {data} = await axios.get(backendUrl + "/api/auth/is-auth", {
				withCredentials: true,
			});
			if (data.success) {
				setIsLoggedin(true);
				getUserData();
			}
		} catch (error) {
			if (error.response?.status !== 401) {
				toast.error(error.response?.data?.message || error.message);
			}
		}
	};

	const getUserData = async () => {
		try {
			const token = localStorage.getItem("token");
			const {data} = await axios.get(`${backendUrl}/api/user/data`, {
				headers: {Authorization: `Bearer ${token}`},
				withCredentials: true,
			});
			data.success ? setUserData(data.userData) : toast.error(data.message);
		} catch (error) {
			toast.error(error.response?.data?.message || error.message);
		}
	};

	useEffect(() => {
		getAuthState();
	}, []);

	const value = {
		backendUrl,
		isLoggedin,
		setIsLoggedin,
		userData,
		setUserData,
		getUserData,
	};
	return (
		<AppContext.Provider value={value}>{props.children}</AppContext.Provider>
	);
};

export default AppContextProvider;
