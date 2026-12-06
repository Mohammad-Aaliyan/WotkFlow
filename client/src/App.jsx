
import { Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Analytics from "./pages/Analytics";
import Achievements from "./pages/Achievements";
import Leaderboard from "./pages/Leaderboard";
import Profile from "./pages/Profile";
import EditProfile from "./pages/EditProfile";

import Workouts from "./pages/Workouts";
import ExerciseLibrary from "./pages/ExerciseLibrary";
import WorkoutBuilder from "./pages/WorkoutBuilder";
import WorkoutDetails from "./pages/WorkoutDetails";
import ActiveWorkout from "./pages/ActiveWorkout";
import WorkoutHistory from "./pages/WorkoutHistory";
import TrainingPlanner from "./pages/TrainingPlanner";
import WorkoutPrograms from "./pages/WorkoutPrograms";
import FitnessGoals from "./pages/FitnessGoals";
import CustomExercises from "./pages/CustomExercises";

import Nutrition from "./pages/Nutrition";
import FoodLibrary from "./pages/FoodLibrary";
import FoodDiary from "./pages/FoodDiary";
import MealPlanner from "./pages/MealPlanner";
import CustomFoods from "./pages/CustomFoods";

import ScanCenter from "./pages/ScanCenter";
import ScannerWorkspace from "./pages/ScannerWorkspace";
import ScanHistory from "./pages/ScanHistory";
import BarcodeScanner from "./pages/BarcodeScanner";
import PoseScanner from "./pages/PoseScanner";
import OcrScanner from "./pages/OcrScanner";

import AICoach from "./pages/AICoach";
import Notifications from "./pages/Notifications";
import Settings from "./pages/Settings";

import AdminDashboard from "./pages/AdminDashboard";
import AdminUsers from "./pages/AdminUsers";
import AdminUserDetails from "./pages/AdminUserDetails";
import AdminResourceManagement from "./pages/AdminResourceManagement";
import AdminOfficialContent from "./pages/AdminOfficialContent";
import AdminAnalytics from "./pages/AdminAnalytics";
import AdminSettings from "./pages/AdminSettings";

import UserLayout from "./layouts/UserLayout";
import AdminLayout from "./layouts/AdminLayout";

import ProtectedRoute from "./components/ProtectedRoute";
import RoleRoute from "./components/RoleRoute";
import { NotFoundPage } from "./components/ErrorPage";

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<UserLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />

          <Route path="/workouts" element={<Workouts />} />
          <Route path="/workout-programs" element={<WorkoutPrograms />} />
          <Route path="/workouts/:id" element={<WorkoutDetails />} />
          <Route path="/workouts/:id/start" element={<ActiveWorkout />} />
          <Route path="/workout-builder" element={<WorkoutBuilder />} />
          <Route path="/workout-history" element={<WorkoutHistory />} />
          <Route path="/exercises" element={<ExerciseLibrary />} />
          <Route path="/custom-exercises" element={<CustomExercises />} />
          <Route path="/training-planner" element={<TrainingPlanner />} />
          <Route path="/fitness-goals" element={<FitnessGoals />} />

          <Route path="/nutrition" element={<Nutrition />} />
          <Route path="/food-library" element={<FoodLibrary />} />
          <Route path="/food-diary" element={<FoodDiary />} />
          <Route path="/meal-planner" element={<MealPlanner />} />
          <Route path="/custom-foods" element={<CustomFoods />} />

          <Route path="/scans" element={<ScanCenter />} />
          <Route path="/scans/barcode" element={<BarcodeScanner />} />
          <Route path="/scans/exercise-form" element={<PoseScanner />} />
          <Route path="/scans/rep-counter" element={<PoseScanner />} />
          <Route path="/scans/posture" element={<PoseScanner />} />
          <Route path="/scans/nutrition-label" element={<OcrScanner />} />
          <Route path="/scans/supplement" element={<OcrScanner />} />
          <Route path="/scans/workout-sheet" element={<OcrScanner />} />
          <Route path="/scans/food" element={<ScannerWorkspace />} />
          <Route path="/scans/equipment" element={<ScannerWorkspace />} />
          <Route path="/scans/gym-setup" element={<ScannerWorkspace />} />
          <Route path="/scans/:scannerType" element={<ScannerWorkspace />} />

          <Route path="/scan-history" element={<ScanHistory />} />

          <Route path="/coach" element={<AICoach />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/achievements" element={<Achievements />} />
          <Route path="/leaderboard" element={<Leaderboard />} />

          <Route path="/profile" element={<Profile />} />
          <Route path="/profile/edit" element={<EditProfile />} />

          <Route path="/settings" element={<Settings />} />
          <Route path="/notifications" element={<Notifications />} />
        </Route>

        <Route element={<RoleRoute allowedRoles={["admin"]} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />

            <Route path="users" element={<AdminUsers />} />
            <Route path="users/:id" element={<AdminUserDetails />} />

            <Route
              path="workouts"
              element={<AdminOfficialContent resource="programs" />}
            />

            <Route
              path="foods"
              element={<AdminOfficialContent resource="foods" />}
            />

            <Route
              path="achievements"
              element={<AdminOfficialContent resource="achievements" />}
            />

            <Route
              path="nutrition"
              element={<AdminResourceManagement resource="nutrition" />}
            />

            <Route
              path="scans"
              element={<AdminResourceManagement resource="scans" />}
            />

            <Route path="analytics" element={<AdminAnalytics />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};

export default App;
