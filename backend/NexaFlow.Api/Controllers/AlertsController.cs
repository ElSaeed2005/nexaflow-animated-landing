using Microsoft.AspNetCore.Mvc;
using Jarvis.Api.Models;
using Jarvis.Api.Services;

namespace Jarvis.Api.Controllers;

[ApiController]
[Route("api/alerts")]
[RequireAuth]
public sealed class AlertsController : ControllerBase
{
    private static readonly string[] AlertTypes =
        { "revenue_spike", "churn_risk", "campaign_roi", "signups_drop", "custom" };
    private static readonly string[] AlertChannels = { "whatsapp", "slack", "email" };

    private readonly DataStore _store;

    public AlertsController(DataStore store) => _store = store;

    [HttpGet]
    public IActionResult Get() => Ok(new { alerts = _store.ListAlerts() });

    [HttpPost]
    public IActionResult Create([FromBody] CreateAlertRequest? body)
    {
        if (body?.Type is null || !AlertTypes.Contains(body.Type))
        {
            return BadRequest(new { error = $"type must be one of: {string.Join(", ", AlertTypes)}" });
        }
        if (body.Channel is null || !AlertChannels.Contains(body.Channel))
        {
            return BadRequest(new { error = $"channel must be one of: {string.Join(", ", AlertChannels)}" });
        }
        if (body.Threshold is null || double.IsNaN(body.Threshold.Value))
        {
            return BadRequest(new { error = "threshold must be a number" });
        }
        if (string.IsNullOrWhiteSpace(body.Message))
        {
            return BadRequest(new { error = "message is required" });
        }

        var alert = _store.CreateAlert(body.Type, body.Channel, body.Threshold.Value, body.Message);
        return StatusCode(StatusCodes.Status201Created, new { alert });
    }
}
