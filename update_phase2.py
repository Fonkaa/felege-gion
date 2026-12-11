from pathlib import Path

target = Path("mobile-app/App.tsx")
if not target.exists():
    print("[!] Could not find mobile-app/App.tsx")
    exit(1)

content = target.read_text(encoding="utf-8")

# Check if MyTickets is registered in navigation stack
if "<Stack.Screen name=\"MyTickets\"" not in content and "<Stack.Screen name=\"Tickets\"" not in content:
    # Inject Stack.Screen for MyTickets right before </Stack.Navigator>
    content = content.replace(
        "</Stack.Navigator>",
        "  <Stack.Screen name=\"MyTickets\" component={MyTicketsScreen} options={{ headerShown: false }} />\n      </Stack.Navigator>"
    )
    print("[✓] Registered MyTicketsScreen in navigation stack.")

target.write_text(content, encoding="utf-8")
print("[✓] App.tsx successfully verified and updated.")