package workshop;

import java.time.LocalDateTime;

@FunctionalInterface
public interface Timer {

    LocalDateTime now();
    
}
