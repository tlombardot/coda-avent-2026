package authentication;

import org.openjdk.jmh.annotations.*;
import org.openjdk.jmh.runner.Runner;
import org.openjdk.jmh.runner.options.Options;
import org.openjdk.jmh.runner.options.OptionsBuilder;

import java.util.List;
import java.util.concurrent.TimeUnit;

@BenchmarkMode(Mode.AverageTime)
@OutputTimeUnit(TimeUnit.MILLISECONDS)
@State(Scope.Benchmark)
@Warmup(iterations = 5, time = 1)
@Measurement(iterations = 3, time = 1)
@Fork(1)
public class SleighBenchmark {

    private List<String> codes;

    @Setup
    public void setup() throws Exception {
        try (var lines = FileUtils.getInputAsStream("codes")) {
            codes = lines.toList();
        }
    }

    @Benchmark
    public long benchmarkIsValidCode() {
        return codes.stream().filter(Sleigh::isValidCode).count();
    }

    static void main() throws Exception {
        Options opt = new OptionsBuilder()
                .include(SleighBenchmark.class.getSimpleName())
                .build();
        new Runner(opt).run();
    }
}
