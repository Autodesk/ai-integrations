# Autodesk Inventor MCP

MCP server for [Autodesk Inventor](https://www.autodesk.com/products/inventor/overview): query and edit a
running Inventor session (documents, assemblies, parameters, iProperties, drawings, representations and
iLogic) from any MCP client.

**Claude writes and runs code on your computer.** Three of the tools run Python or iLogic code that the
assistant writes, with your Windows user's permissions. Read [Tools that run code](#tools-that-run-code)
before you use them.

## How it works

This package is a thin **bridge**. The MCP server itself is built into Inventor 2027.2 and later, as part of
the Autodesk Assistant add-in. Inventor installs a small proxy, `InvMcpStdio.exe`, in
`<Inventor install folder>\Bin\AutodeskAssistant\`. The MCP client starts the proxy as a stdio server, and the
proxy relays messages to the running Inventor over local named pipes. Nothing is hosted by Autodesk, and the
proxy opens no network port.

- The proxy never starts Inventor. If Inventor isn't running, the connection fails with a message that says so.
- Only one agent can be connected to an Inventor session at a time.

This server requires Autodesk Inventor. If you don't already have it, [download Inventor (www.autodesk.com)](https://www.autodesk.com/products/inventor/overview) to get started.

## Requirements

- Windows.
- Autodesk Inventor Professional **2027.2 or later**, installed and **running**. Inventor Read Only isn't supported.
- Signed in to your Autodesk account in Inventor. Tool calls are refused until you sign in.
- The Autodesk Assistant add-in loaded in Inventor. It is the add-in that hosts the server.
- An MCP client: Claude Desktop (MCPB bundle), Claude Code or Claude Cowork (plugin), or Cursor (manual configuration).

## Install

### Claude Desktop

Download `inventor_mcpb.mcpb` from the [Inventor MCP release](https://github.com/Autodesk/ai-integrations/releases)
and open it with Claude Desktop. The bundle finds `InvMcpStdio.exe` in your Inventor installation and starts it.
It asks for a path only if you want to override that: leave the setting empty to use the default.

### Claude Code and Claude Cowork

Install the **Autodesk Inventor** plugin from the Claude plugin directory. The plugin starts the Inventor proxy
for you through `launch-inventor-mcp.cmd`, a short script in this folder that finds `InvMcpStdio.exe` in your
Inventor installation and runs it. The script downloads and installs nothing. The Claude Desktop bundle uses
the same lookup, in `mcpb/index.js`.

To try the plugin from a clone of this repository instead, run Claude Code with
`claude --plugin-dir inventor/local-mcp-server`.

If Inventor is installed in a non-default location and the script can't find the proxy, set the environment
variable `INVENTOR_MCP_STDIO` to the full path of `InvMcpStdio.exe`.

### Cursor

Open **Settings > Cursor Settings > Tools & MCPs** and add Inventor to your MCP configuration
(`~/.cursor/mcp.json`, or `.cursor/mcp.json` in a project):

```json
{
  "mcpServers": {
    "inventor": {
      "command": "C:\\Program Files\\Autodesk\\Inventor 2027\\Bin\\AutodeskAssistant\\InvMcpStdio.exe",
      "args": ["/Inventor"]
    }
  }
}
```

Adjust the path if Inventor is installed somewhere else. The one argument, `/Inventor`, is required.

## Tools

The server offers 46 tools. Each one is listed below, grouped by what it does. **Modify** means the tool changes
the open documents, the files on disk or the Inventor settings. The tools marked **destructive** declare
`destructiveHint: true` to the client, so a client that honors the hint asks before it runs them.

Most tools that modify a document are recorded as a single entry in Inventor's Undo list. The tools that run
code are not wrapped in an Undo entry, and a script that fails partway can leave partial changes behind.

### Read

| Tool | What it does |
|---|---|
| `get_all_open_documents` | Lists the open documents. |
| `get_document_info` | Returns information about the active document or a named one. |
| `get_document_selections` | Returns the objects currently selected in the active document. |
| `get_document_settings` | Returns a document's settings. |
| `get_document_parameters` | Returns a document's parameters, or one parameter by name. |
| `get_document_properties` | Returns iProperties from one or more documents. |
| `get_document_property_sets` | Lists the iProperty sets in a document. |
| `get_occurrence_properties` | Returns the instance properties of a component occurrence. |
| `get_component_states` | Returns state information for component occurrences in an assembly. |
| `get_referenced_components` | Returns the components a part document references. |
| `get_representations` | Returns the representations of a part or assembly, such as design views and model states. |
| `get_member_table` | Returns the rows of an iPart, iAssembly or model state factory table. |
| `find_materials` | Finds the materials or appearances available in a document. |
| `get_files` | Lists files in a folder, with paging and filtering. |
| `get_file_information` | Returns size, dates and attributes of a file. |
| `get_event_triggers` | Lists the iLogic event triggers, global or per document. |
| `list_ilogic_rules_and_forms` | Lists iLogic rules and forms with their metadata. |
| `read_ilogic_rule` | Returns the metadata and VB.NET source of an iLogic rule. |
| `get_script_documentation` | Returns the Python and iLogic author guides and Inventor API symbol lookup. |

### Modify documents and settings

| Tool | What it does |
|---|---|
| `open_file` | Opens an Inventor document, optionally for a model state or iMember. |
| `save_document` | Saves the active or a named document. |
| `update_document` | Updates out-of-date entities and recomputes. |
| `close_documents` | Closes open documents. **Destructive.** |
| `find_document_objects` | Finds objects by type and name, and can optionally select, rename, suppress or hide them. |
| `edit_document_settings` | Changes document settings. |
| `set_view` | Sets the camera to a standard orthographic or isometric view. |
| `get_project_info` | Returns project information, and can activate the project. |
| `create_user_parameter` | Creates a user parameter. |
| `edit_parameter` | Edits an existing parameter. |
| `delete_parameters` | Deletes user parameters. **Destructive.** |
| `edit_properties` | Edits iProperties on documents or occurrences. |
| `delete_properties` | Deletes properties from documents or occurrences. **Destructive.** |
| `place_component` | Places a part or subassembly into the active assembly. |
| `set_component_state` | Changes the state of component occurrences, in batches. |
| `edit_member_table` | Edits cells in a factory table and can set the default row. |
| `edit_representation` | Creates, activates, deletes or renames representations. **Destructive.** |
| `export_document_as_pdf` | Writes documents to PDF files at the paths you give. |
| `export_document_as_image` | Writes documents to BMP, JPEG, PNG, TIFF or GIF files at the paths you give. |

### Tools that run code

These tools run code that the assistant writes. They reach whatever your Windows user account can reach,
including Inventor documents, local files and the network. They are marked **destructive** and **open world**,
and their effects may not be undoable.

| Tool | What it does |
|---|---|
| `execute_python_script` | Runs a Python script, inline or from a `.py` file, as a subprocess of Inventor using the `adsk.inventor` bindings. |
| `execute_ilogic_code` | Runs VB.NET iLogic code once, as a temporary external rule. The code isn't saved. |
| `run_ilogic_rule` | Runs an existing iLogic rule, internal or external, by name. |

These tools write or configure rules that run later, when you or an event trigger runs them:

| Tool | What it does |
|---|---|
| `create_ilogic_rule` | Creates an internal rule in a document, or an external rule file. |
| `edit_ilogic_rule` | Changes an existing rule's code, name or active state. **Destructive.** |
| `delete_ilogic_rule` | Deletes a rule. **Destructive.** |
| `edit_event_triggers` | Adds, removes or reorders the rules that run on document or application events. **Destructive.** |
| `manage_external_rule_directories` | Adds or removes a folder in iLogic's External Rule Directories list. The change is application-wide, persists across sessions and can't be undone with Undo. **Destructive.** |

**Keep your client's permission prompts on for these tools, and don't set the client to approve them
automatically.** Read the code before you allow a run. iLogic's security inspection can block rules that use
certain .NET APIs, and it doesn't replace reading the code.

## Troubleshooting

When the proxy can't connect, it prints a message to stderr, which your client shows in its MCP server log,
and exits with a code:

| Exit code | Meaning | What to do |
|---|---|---|
| 1 | Bad arguments | Pass exactly one argument, `/Inventor`. |
| 2 | No running Inventor | Start Inventor, then reconnect. |
| 3 | Inventor Read Only | Use Inventor Professional. |
| 4 | Add-in not ready | Wait for Inventor to finish loading. |
| 5 | Another agent is connected | Disconnect the other agent first. |
| 6 | Inventor exited mid-session | Restart Inventor and reconnect. |
| 7 | Not signed in | Sign in to your Autodesk account in Inventor. |
| 8 | Inventor older than 2027.2 | Update to Inventor 2027.2 or later. |
| 9 | Add-in unloaded | Reload the Autodesk Assistant add-in, then reconnect. |
| 10 | Proxy not found | Reported by `launch-inventor-mcp.cmd` and `mcpb/index.js`. Install Inventor 2027.2 or later, or set `INVENTOR_MCP_STDIO`. |

To collect a connection log, set the environment variable `EnableInventorMcpLogs` to `1` before you start the
client. The proxy then writes `%TEMP%\AutodeskAssistant\InvMcpStdio.log`.

## Documentation

<https://help.autodesk.com/view/ADSKMCP/ENU/>

## Directory layout

| Path | Purpose |
|---|---|
| `server.json` | MCP registry listing (`mcp-publisher publish` reads this) |
| `.claude-plugin/plugin.json` | Claude plugin manifest |
| `.mcp.json` | Declares the local MCP server for the plugin |
| `launch-inventor-mcp.cmd` | Plugin launcher: finds and starts `InvMcpStdio.exe` from your Inventor installation |
| `mcpb/` | Source of the Claude Desktop bundle: `manifest.json`, `index.js` (the launcher) and `LICENSE` |
| `release/` | Built `.mcpb` bundles, one folder per version |
| `LICENSE` | MIT |

## Support

Open an [issue](https://github.com/Autodesk/ai-integrations/issues) for problems with setup or this
documentation, and mention Inventor. For questions about Inventor itself, visit the
[Autodesk Community forums](https://forums.autodesk.com).

To report a security vulnerability, follow the
[Autodesk Vulnerability Disclosure Policy](https://www.autodesk.com/trust/security/vulnerability-disclosure-policy)
and submit your report through [Autodesk on HackerOne](https://hackerone.com/autodesk). Do not open a public
issue for security reports.

## License

[LICENSE](./LICENSE) covers files under this directory. It does not cover Autodesk Inventor, the Inventor MCP
server built into it, `InvMcpStdio.exe`, or any content or data that Inventor returns through it. Use of
Autodesk Inventor and the Autodesk Inventor MCP server is subject to Autodesk's
[Terms of Use](https://www.autodesk.com/company/terms-of-use/en/general-terms) and
[Privacy Statement](https://www.autodesk.com/company/legal-notices-trademarks/privacy-statement).
