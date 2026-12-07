package workshop.event;

import java.time.LocalDateTime;

import static workshop.TimeFormatter.formatTime;

public record LoginEvent(LocalDateTime timestamp, String elf) implements WorkshopEvent {

    @Override
    public String toString() {
        return "[" + formatTime(timestamp) + "] " + elf + " s’est connecté";
    }
}
