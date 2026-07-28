import { Tabs } from "expo-router";
import React from "react";

import { HapticTab } from "@/components/haptic-tab";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { TasksProvider } from "@/src/hooks/TasksProvider";

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <TasksProvider>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: Colors[colorScheme ?? "light"].tint,
          headerShown: false,
          tabBarButton: HapticTab,
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "ホーム",
            tabBarIcon: ({ color }) => (
              <IconSymbol size={25} name="house.fill" color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="projects"
          options={{
            title: "プロジェクト",
            tabBarIcon: ({ color }) => (
              <IconSymbol size={25} name="folder.fill" color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="logs"
          options={{
            title: "ログ",
            tabBarIcon: ({ color }) => (
              <IconSymbol
                size={25}
                name="list.bullet.rectangle"
                color={color}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="create"
          options={{
            title: "作成",
            tabBarIcon: ({ color }) => (
              <IconSymbol size={25} name="plus.circle.fill" color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="settings"
          options={{
            title: "設定",
            tabBarIcon: ({ color }) => (
              <IconSymbol size={25} name="gearshape.fill" color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="explore"
          options={{
            href: null,
          }}
        />
      </Tabs>
    </TasksProvider>
  );
}
