using Microsoft.AspNetCore.Mvc;
using Jarvis.Api.Services;

namespace Jarvis.Api.Controllers;

[ApiController]
[Route("api/workspaces")]
[RequireAuth]
public sealed class WorkspacesController : ControllerBase
{
    private readonly DataStore _store;

    public WorkspacesController(DataStore store) => _store = store;

    [HttpGet]
    public IActionResult Get() => Ok(new { workspaces = _store.ListWorkspaces() });
}
