package sockmatch;
import java.util.function.BiFunction;

public record Scorer(BiFunction<Sock, Sock, Integer> scorer) {
    
}
