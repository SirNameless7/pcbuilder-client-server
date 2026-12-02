using System.ComponentModel.DataAnnotations;

namespace PCBuilder.API.Models
{
    public enum SupportTicketStatus
    {
        New = 0,
        InProgress = 1,
        Resolved = 2
    }

    public class SupportTicket
    {
        [Key]
        public int Id { get; set; }
        
        public string UserId { get; set; } = string.Empty;
        public string UserName { get; set; } = string.Empty;
        
        public string Message { get; set; } = string.Empty;
        
        public string? Reply { get; set; }
        
        public SupportTicketStatus Status { get; set; } = SupportTicketStatus.New;
        
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
