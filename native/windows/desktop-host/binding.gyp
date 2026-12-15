{
  "targets": [
    {
      "target_name": "dreamdesk_host",
      "sources": ["desktop_host.cc"],
      "conditions": [
        ["OS=='win'", {
          "libraries": ["user32.lib"]
        }]
      ]
    }
  ]
}
