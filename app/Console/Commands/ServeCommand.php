<?php

namespace App\Console\Commands;

use Illuminate\Foundation\Console\ServeCommand as BaseServeCommand;
use Illuminate\Support\Carbon;
use Illuminate\Support\Env;

class ServeCommand extends BaseServeCommand
{
    /**
     * Get the date from the given PHP server output.
     *
     * @param  string  $line
     * @return \Illuminate\Support\Carbon
     */
    protected function getDateFromLine($line)
    {
        $regex = env('PHP_CLI_SERVER_WORKERS', 1) > 1
            ? '/^\[\d+]\s\[([a-zA-Z0-9: ]+)\]/'
            : '/^\[([^\]]+)\]/';

        $line = str_replace('  ', ' ', $line);
        $line = trim($line); // Trim leading/trailing spaces to handle Windows output

        preg_match($regex, $line, $matches);

        if (!isset($matches[1])) {
            // Fallback: try to extract date without strict regex
            if (preg_match('/\[([^\]]+)\]/', $line, $matches)) {
                return Carbon::createFromFormat('D M d H:i:s Y', $matches[1]);
            }
            // If still no match, return current time as fallback
            return now();
        }

        return Carbon::createFromFormat('D M d H:i:s Y', $matches[1]);
    }
}
