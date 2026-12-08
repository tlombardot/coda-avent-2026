package workshop;

import java.time.Clock;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

public class TimeFormatter {
    private static final DateTimeFormatter LOG_TIME_FORMAT =
            DateTimeFormatter.ofPattern("HH:mm:ss");
    public static Clock c = Clock.systemUTC();

    public static String formatTime(LocalDateTime timestamp) {
        return timestamp.format(LOG_TIME_FORMAT);
    }
}
