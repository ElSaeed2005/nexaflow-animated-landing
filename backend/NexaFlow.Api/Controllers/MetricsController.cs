using Microsoft.AspNetCore.Mvc;
using Jarvis.Api.Services;

namespace Jarvis.Api.Controllers;

[ApiController]
[Route("api/metrics")]
[RequireAuth]
public sealed class MetricsController : ControllerBase
{
    private readonly DataStore _store;

    public MetricsController(DataStore store) => _store = store;

    [HttpGet("overview")]
    public IActionResult Overview() => Ok(new { overview = _store.GetOverview() });

    [HttpGet("growth")]
    public IActionResult Growth() => Ok(new { weeks = _store.GetGrowth() });
}
