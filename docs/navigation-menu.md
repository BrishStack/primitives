# NavigationMenu

Site navigation with panels of links.

```tsx
<NavigationMenu.Root aria-label="Main">
  <NavigationMenu.List>
    <NavigationMenu.Item value="products">
      <NavigationMenu.Trigger>Products</NavigationMenu.Trigger>
      <NavigationMenu.Content>
        <NavigationMenu.Link href="/a" active>A</NavigationMenu.Link>
      </NavigationMenu.Content>
    </NavigationMenu.Item>
  </NavigationMenu.List>
</NavigationMenu.Root>
```

These are disclosure buttons and links, not an application menu: Tab moves between them, Enter or Space opens a panel, Escape closes it. A mouse opens a panel by hovering. `createNavigationMenu()` holds which panel is open.

## Keys

| Key | Does |
| --- | --- |
| Tab | moves between buttons and links |
| Enter, Space | opens or closes a panel |
| Escape | closes the panel |
