{
  "targets": [
    {
      "target_name": "dreamdesk_host",
      "sources": ["desktop_host.cc"],
      "conditions": [
        ["OS=='win'", {
          "libraries": ["-luser32.lib"]
        }]
      ]
    }
  ]
}
