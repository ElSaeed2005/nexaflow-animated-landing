using System.Text.Json;
using Jarvis.Api.Models;

namespace Jarvis.Api.Services;

/// <summary>
/// Data layer. Demo persistence: a JSON file on disk (Data/db.json).
/// In production this service is the seam where EF Core + PostgreSQL /
/// SQL Server would slot in — controllers only call these methods,
/// never the file directly.
/// </summary>
public sealed class DataStore
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNameCaseInsensitive = true,
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        WriteIndented = true
    };

    private readonly string _dbPath;
    private readonly object _gate = new();

    public DataStore(IHostEnvironment environment)
    {
        // Prefer the project copy (dotnet run) so created alerts persist in
        // Data/db.json; fall back to the copy next to the published binary.
        var projectCopy = Path.Combine(environment.ContentRootPath, "Data", "db.json");
        var outputCopy = Path.Combine(AppContext.BaseDirectory, "Data", "db.json");
        _dbPath = File.Exists(projectCopy) ? projectCopy : outputCopy;
    }

    private Database ReadDb()
    {
        var raw = File.ReadAllText(_dbPath);
        return JsonSerializer.Deserialize<Database>(raw, JsonOptions) ?? new Database();
    }

    private void WriteDb(Database db)
    {
        // Write to a temp file then rename, so a crash mid-write can't corrupt db.json.
        var tmp = _dbPath + ".tmp";
        File.WriteAllText(tmp, JsonSerializer.Serialize(db, JsonOptions) + "\n");
        File.Move(tmp, _dbPath, overwrite: true);
    }

    public User? FindUserByEmail(string email)
    {
        lock (_gate)
        {
            return ReadDb().Users.FirstOrDefault(u =>
                string.Equals(u.Email, email, StringComparison.OrdinalIgnoreCase));
        }
    }

    public Overview GetOverview()
    {
        lock (_gate) { return ReadDb().Metrics.Overview; }
    }

    public List<GrowthWeek> GetGrowth()
    {
        lock (_gate) { return ReadDb().Metrics.Growth; }
    }

    public List<Workspace> ListWorkspaces()
    {
        lock (_gate) { return ReadDb().Workspaces; }
    }

    public List<Alert> ListAlerts()
    {
        lock (_gate) { return ReadDb().Alerts; }
    }

    public Alert CreateAlert(string type, string channel, double threshold, string message)
    {
        lock (_gate)
        {
            var db = ReadDb();
            var alert = new Alert
            {
                Id = "alr_" + ToBase36(DateTimeOffset.UtcNow.ToUnixTimeMilliseconds()),
                Type = type,
                Channel = channel,
                Threshold = threshold,
                Message = message,
                Enabled = true,
                CreatedAt = DateTime.UtcNow.ToString("yyyy-MM-ddTHH:mm:ss.fffZ")
            };
            db.Alerts.Add(alert);
            WriteDb(db);
            return alert;
        }
    }

    public List<DemoRequest> ListDemoRequests()
    {
        lock (_gate) { return ReadDb().DemoRequests; }
    }

    public DemoRequest CreateDemoRequest(
        string name, string email, string company, string monthlyOrders, string message)
    {
        lock (_gate)
        {
            var db = ReadDb();
            var request = new DemoRequest
            {
                Id = "demo_" + ToBase36(DateTimeOffset.UtcNow.ToUnixTimeMilliseconds()),
                Name = name,
                Email = email,
                Company = company,
                MonthlyOrders = monthlyOrders,
                Message = message,
                Status = "new",
                CreatedAt = DateTime.UtcNow.ToString("yyyy-MM-ddTHH:mm:ss.fffZ")
            };
            db.DemoRequests.Add(request);
            WriteDb(db);
            return request;
        }
    }

    private static string ToBase36(long value)
    {
        const string digits = "0123456789abcdefghijklmnopqrstuvwxyz";
        if (value == 0) return "0";
        var chars = new List<char>();
        while (value > 0)
        {
            chars.Add(digits[(int)(value % 36)]);
            value /= 36;
        }
        chars.Reverse();
        return new string(chars.ToArray());
    }
}
