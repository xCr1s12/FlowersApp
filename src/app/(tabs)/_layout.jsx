import CustomTabBar from "../../components/navigation/CustomTabs";
import { AppDataProvider } from "../../context/AppDataContext";

export default function TabsLayout() {
  return (
    <AppDataProvider>
      <CustomTabBar />
    </AppDataProvider>
  );
}
