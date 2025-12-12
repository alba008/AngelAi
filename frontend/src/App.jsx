// src/App.jsx
import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { ApolloProvider } from "@apollo/client";
import { ThemeProvider, CssBaseline } from "@mui/material";

import { apollo } from "./utils/api";
import theme from "./theme";

import { AuthProvider } from "./contexts/AuthContext";
import { UIProvider } from "./contexts/UIContext";

import MainLayout from "./layout/MainLayout";
import HomePage from "./pages/HomePage";
import MyMessages from "./pages/MyMessages";
import About from "./pages/About";
import ApolloProbe from "./pages/ApolloProbe";
import Login from "./pages/Login";

export default function App() {
  return (
    <ApolloProvider client={apollo}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <BrowserRouter>
          <AuthProvider>
            <UIProvider>
              <Routes>
                {/* Login stays simple */}
                <Route path="/login" element={<Login />} />

                {/* Everything else uses MainLayout */}
                <Route
                  path="/"
                  element={
                    <MainLayout>
                      <HomePage />
                    </MainLayout>
                  }
                />
                <Route
                  path="/messages"
                  element={
                    <MainLayout>
                      <MyMessages />
                    </MainLayout>
                  }
                />
                <Route
                  path="/about"
                  element={
                    <MainLayout>
                      <About />
                    </MainLayout>
                  }
                />
                <Route
                  path="/probe"
                  element={
                    <MainLayout>
                      <ApolloProbe />
                    </MainLayout>
                  }
                />

                {/* 404 → home */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </UIProvider>
          </AuthProvider>
        </BrowserRouter>
      </ThemeProvider>
    </ApolloProvider>
  );
}
